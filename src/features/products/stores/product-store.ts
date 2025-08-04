import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import ProductService from '@/services/product-service';
import type { Product, CreateProductRequest, UpdateProductRequest, ProductFilters, ProductsResponse } from '@/types/product';

interface ProductState {
  // State
  products: Product[];
  currentProduct: Product | null;
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  error: string | null;
  filters: ProductFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  selectedProducts: string[];

  // Actions
  fetchProducts: (filters?: ProductFilters) => Promise<void>;
  fetchProduct: (id: string) => Promise<void>;
  createProduct: (data: CreateProductRequest) => Promise<Product | null>;
  updateProduct: (id: string, data: UpdateProductRequest) => Promise<Product | null>;
  deleteProduct: (id: string) => Promise<void>;
  bulkDeleteProducts: (ids: string[]) => Promise<void>;
  searchProducts: (query: string) => Promise<void>;
  setFilters: (filters: ProductFilters) => void;
  setCurrentProduct: (product: Product | null) => void;
  setSelectedProducts: (ids: string[]) => void;
  toggleProductSelection: (id: string) => void;
  selectAllProducts: () => void;
  clearSelection: () => void;
  clearError: () => void;
  reset: () => void;
}

const initialState = {
  products: [],
  currentProduct: null,
  isLoading: false,
  isCreating: false,
  isUpdating: false,
  isDeleting: false,
  error: null,
  filters: {
    page: 1,
    limit: 10,
  },
  pagination: {
    page: 1,
    limit: 10,
    total: 0,
    total_pages: 0,
  },
  selectedProducts: [],
};

export const useProductStore = create<ProductState>()(
  devtools(
    (set, get) => ({
      ...initialState,

      fetchProducts: async (filters?: ProductFilters) => {
        set({ isLoading: true, error: null });
        try {
          const currentFilters = { ...get().filters, ...filters };
          console.log('Fetching products with filters:', currentFilters);
          
          const response = await ProductService.getProducts(currentFilters);
          console.log('API Response:', response);
          
          // Check if response is an array (direct products) or an object (ProductsResponse)
          let products: Product[];
          let pagination = {
            page: currentFilters.page || 1,
            limit: currentFilters.limit || 10,
            total: 0,
            total_pages: 1,
          };
          
          if (Array.isArray(response)) {
            // API returns products array directly
            products = response;
            pagination.total = products.length;
            console.log('Products from array response:', products);
          } else {
            // API returns ProductsResponse object
            products = response.products || [];
            pagination = {
              page: response.page || pagination.page,
              limit: response.limit || pagination.limit,
              total: response.total || products.length,
              total_pages: response.total_pages || 1,
            };
            console.log('Products from object response:', products);
          }
          
          console.log('Final products array:', products);
          console.log('Products length:', products.length);
          
          set({
            products: products,
            filters: currentFilters,
            pagination: pagination,
            isLoading: false,
          });
          
          console.log('Store updated, current products:', get().products);
        } catch (error: any) {
          console.error('Error fetching products:', error);
          set({
            error: error.message || 'Failed to fetch products',
            isLoading: false,
          });
        }
      },

      fetchProduct: async (id: string) => {
        set({ isLoading: true, error: null });
        try {
          const organization = (await import('@/features/auth/stores/auth-store')).useAuthStore.getState().organization;
          if (!organization) throw new Error('No organization found. Please log in.');
          const product = await ProductService.getById(organization.id, Number(id));
          set({
            currentProduct: product,
            isLoading: false,
          });
        } catch (error: any) {
          set({
            error: error.message || 'Failed to fetch product',
            isLoading: false,
          });
        }
      },

      createProduct: async (data: CreateProductRequest) => {
        set({ isCreating: true, error: null });
        try {
          const organization = (await import('@/features/auth/stores/auth-store')).useAuthStore.getState().organization;
          if (!organization) throw new Error('No organization found. Please log in.');
          const product = await ProductService.create(organization.id, data);
          set((state) => ({
            products: [product, ...state.products],
            isCreating: false,
          }));
          return product;
        } catch (error: any) {
          set({
            error: error.message || 'Failed to create product',
            isCreating: false,
          });
          return null;
        }
      },

      updateProduct: async (id: string, data: UpdateProductRequest) => {
        set({ isUpdating: true, error: null });
        try {
          const organization = (await import('@/features/auth/stores/auth-store')).useAuthStore.getState().organization;
          if (!organization) throw new Error('No organization found. Please log in.');
          const updatedProduct = await ProductService.update(organization.id, Number(id), data);
          set((state) => ({
            products: state.products.map((p) => (p.id === id ? updatedProduct : p)),
            currentProduct: state.currentProduct?.id === id ? updatedProduct : state.currentProduct,
            isUpdating: false,
          }));
          return updatedProduct;
        } catch (error: any) {
          set({
            error: error.message || 'Failed to update product',
            isUpdating: false,
          });
          return null;
        }
      },

      deleteProduct: async (id: string) => {
        set({ isDeleting: true, error: null });
        try {
          const organization = (await import('@/features/auth/stores/auth-store')).useAuthStore.getState().organization;
          if (!organization) throw new Error('No organization found. Please log in.');
          await ProductService.delete(organization.id, Number(id));
          set((state) => ({
            products: state.products.filter((p) => p.id !== id),
            currentProduct: state.currentProduct?.id === id ? null : state.currentProduct,
            selectedProducts: state.selectedProducts.filter((selectedId) => selectedId !== id),
            isDeleting: false,
          }));
        } catch (error: any) {
          set({
            error: error.message || 'Failed to delete product',
            isDeleting: false,
          });
        }
      },

      bulkDeleteProducts: async (ids: string[]) => {
        // Not implemented in ProductService, so just remove from state for now
        set((state) => ({
          products: state.products.filter((p) => !ids.includes(p.id)),
          selectedProducts: [],
          isDeleting: false,
        }));
      },

      searchProducts: async (query: string) => {
        // Not implemented in ProductService, so just filter locally for now
        set((state) => {
          const products = state.products.filter((p) =>
            p.name?.toLowerCase().includes(query.toLowerCase())
          );
          return { products, isLoading: false };
        });
      },

      setFilters: (filters: ProductFilters) => {
        set((state) => ({
          filters: { ...state.filters, ...filters },
        }));
      },

      setCurrentProduct: (product: Product | null) => {
        set({ currentProduct: product });
      },

      setSelectedProducts: (ids: string[]) => {
        set({ selectedProducts: ids });
      },

      toggleProductSelection: (id: string) => {
        set((state) => ({
          selectedProducts: state.selectedProducts.includes(id)
            ? state.selectedProducts.filter((selectedId) => selectedId !== id)
            : [...state.selectedProducts, id],
        }));
      },

      selectAllProducts: () => {
        set((state) => ({
          selectedProducts: state.products.map((p) => p.id),
        }));
      },

      clearSelection: () => {
        set({ selectedProducts: [] });
      },

      clearError: () => {
        set({ error: null });
      },

      reset: () => {
        set(initialState);
      },
    }),
    {
      name: 'product-store',
    }
  )
);

// Selector hooks
export const useProducts = () => useProductStore((state) => state.products);
export const useCurrentProduct = () => useProductStore((state) => state.currentProduct);
export const useProductLoading = () => useProductStore((state) => state.isLoading);
export const useProductCreating = () => useProductStore((state) => state.isCreating);
export const useProductUpdating = () => useProductStore((state) => state.isUpdating);
export const useProductDeleting = () => useProductStore((state) => state.isDeleting);
export const useProductError = () => useProductStore((state) => state.error);
export const useProductFilters = () => useProductStore((state) => state.filters);
export const useProductPagination = () => useProductStore((state) => state.pagination);
export const useSelectedProducts = () => useProductStore((state) => state.selectedProducts);