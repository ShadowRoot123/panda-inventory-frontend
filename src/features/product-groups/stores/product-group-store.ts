import { create } from 'zustand';
import { devtools } from 'zustand/middleware';
import ProductGroupService from '@/services/product-group-service';
import type { ProductGroup, CreateProductGroupRequest, UpdateProductGroupRequest, ProductGroupFilters, ProductGroupsResponse } from '@/types/product';

interface ProductGroupState {
  // State
  productGroups: ProductGroup[];
  currentProductGroup: ProductGroup | null;
  isLoading: boolean;
  isCreating: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  error: string | null;
  filters: ProductGroupFilters;
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
  selectedProductGroups: string[];

  // Actions
  fetchProductGroups: (filters?: ProductGroupFilters) => Promise<void>;
  fetchAllProductGroups: () => Promise<void>;
  fetchProductGroup: (id: string) => Promise<void>;
  createProductGroup: (data: CreateProductGroupRequest) => Promise<void>;
  updateProductGroup: (id: string, data: UpdateProductGroupRequest) => Promise<void>;
  deleteProductGroup: (id: string) => Promise<void>;
  searchProductGroups: (query: string) => Promise<void>;
  bulkDeleteProductGroups: (ids: string[]) => Promise<void>;
  setFilters: (filters: Partial<ProductGroupFilters>) => void;
  setCurrentProductGroup: (productGroup: ProductGroup | null) => void;
  setSelectedProductGroups: (ids: string[]) => void;
  toggleProductGroupSelection: (id: string) => void;
  clearSelection: () => void;
  clearError: () => void;
  reset: () => void;
}

const initialState = {
  productGroups: [],
  currentProductGroup: null,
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
  selectedProductGroups: [],
};

export const useProductGroupStore = create<ProductGroupState>()(devtools(
  (set, get) => ({
    ...initialState,

    fetchProductGroups: async (filters?: ProductGroupFilters) => {
      set({ isLoading: true, error: null });
      try {
        const currentFilters = { ...get().filters, ...filters };
        const response = await ProductGroupService.getProductGroups(currentFilters);
        
        let productGroups: ProductGroup[] = [];
        let pagination = get().pagination;
        
        if (Array.isArray(response)) {
          // Handle array response (fallback)
          productGroups = response;
          pagination = {
            ...pagination,
            total: response.length,
            total_pages: Math.ceil(response.length / pagination.limit),
          };
          console.log('Product groups from array response:', productGroups);
        } else if (response && typeof response === 'object') {
          // Handle object response with pagination
          if (response.product_groups && Array.isArray(response.product_groups)) {
            productGroups = response.product_groups;
          } else {
            productGroups = response.product_groups || [];
          }
          pagination = {
            page: response.page || pagination.page,
            limit: response.limit || pagination.limit,
            total: response.total || productGroups.length,
            total_pages: response.total_pages || 1,
          };
          console.log('Product groups from object response:', productGroups);
        }
        
        set({
          productGroups,
          pagination,
          filters: currentFilters,
          isLoading: false,
        });
      } catch (error) {
        console.error('Error fetching product groups:', error);
        set({
          error: error instanceof Error ? error.message : 'Failed to fetch product groups',
          isLoading: false,
        });
      }
    },

    fetchAllProductGroups: async () => {
      set({ isLoading: true, error: null });
      try {
        const productGroups = await ProductGroupService.getAllProductGroups();
        set({
          productGroups,
          isLoading: false,
        });
      } catch (error) {
        console.error('Error fetching all product groups:', error);
        set({
          error: error instanceof Error ? error.message : 'Failed to fetch product groups',
          isLoading: false,
        });
      }
    },

    fetchProductGroup: async (id: string) => {
      set({ isLoading: true, error: null });
      try {
        const productGroup = await ProductGroupService.getProductGroup(id);
        set({
          currentProductGroup: productGroup,
          isLoading: false,
        });
      } catch (error) {
        console.error('Error fetching product group:', error);
        set({
          error: error instanceof Error ? error.message : 'Failed to fetch product group',
          isLoading: false,
        });
      }
    },

    createProductGroup: async (data: CreateProductGroupRequest) => {
      set({ isCreating: true, error: null });
      try {
        const productGroup = await ProductGroupService.createProductGroup(data);
        set((state) => ({
          productGroups: [productGroup, ...state.productGroups],
          isCreating: false,
        }));
      } catch (error) {
        console.error('Error creating product group:', error);
        set({
          error: error instanceof Error ? error.message : 'Failed to create product group',
          isCreating: false,
        });
        throw error;
      }
    },

    updateProductGroup: async (id: string, data: UpdateProductGroupRequest) => {
      set({ isUpdating: true, error: null });
      try {
        const updatedProductGroup = await ProductGroupService.updateProductGroup(id, data);
        set((state) => ({
          productGroups: state.productGroups.map((pg) =>
            pg.id === id ? updatedProductGroup : pg
          ),
          currentProductGroup: state.currentProductGroup?.id === id ? updatedProductGroup : state.currentProductGroup,
          isUpdating: false,
        }));
      } catch (error) {
        console.error('Error updating product group:', error);
        set({
          error: error instanceof Error ? error.message : 'Failed to update product group',
          isUpdating: false,
        });
        throw error;
      }
    },

    deleteProductGroup: async (id: string) => {
      set({ isDeleting: true, error: null });
      try {
        await ProductGroupService.deleteProductGroup(id);
        set((state) => ({
          productGroups: state.productGroups.filter((pg) => pg.id !== id),
          currentProductGroup: state.currentProductGroup?.id === id ? null : state.currentProductGroup,
          selectedProductGroups: state.selectedProductGroups.filter((pgId) => pgId !== id),
          isDeleting: false,
        }));
      } catch (error) {
        console.error('Error deleting product group:', error);
        set({
          error: error instanceof Error ? error.message : 'Failed to delete product group',
          isDeleting: false,
        });
        throw error;
      }
    },

    searchProductGroups: async (query: string) => {
      set({ isLoading: true, error: null });
      try {
        const productGroups = await ProductGroupService.searchProductGroups(query);
        set({
          productGroups,
          isLoading: false,
        });
      } catch (error) {
        console.error('Error searching product groups:', error);
        set({
          error: error instanceof Error ? error.message : 'Failed to search product groups',
          isLoading: false,
        });
      }
    },

    bulkDeleteProductGroups: async (ids: string[]) => {
      set({ isDeleting: true, error: null });
      try {
        await ProductGroupService.bulkDelete(ids);
        set((state) => ({
          productGroups: state.productGroups.filter((pg) => !ids.includes(pg.id)),
          selectedProductGroups: [],
          isDeleting: false,
        }));
      } catch (error) {
        console.error('Error bulk deleting product groups:', error);
        set({
          error: error instanceof Error ? error.message : 'Failed to delete product groups',
          isDeleting: false,
        });
        throw error;
      }
    },

    setFilters: (filters: Partial<ProductGroupFilters>) => {
      set((state) => ({
        filters: { ...state.filters, ...filters },
      }));
    },

    setCurrentProductGroup: (productGroup: ProductGroup | null) => {
      set({ currentProductGroup: productGroup });
    },

    setSelectedProductGroups: (ids: string[]) => {
      set({ selectedProductGroups: ids });
    },

    toggleProductGroupSelection: (id: string) => {
      set((state) => ({
        selectedProductGroups: state.selectedProductGroups.includes(id)
          ? state.selectedProductGroups.filter((pgId) => pgId !== id)
          : [...state.selectedProductGroups, id],
      }));
    },

    clearSelection: () => {
      set({ selectedProductGroups: [] });
    },

    clearError: () => {
      set({ error: null });
    },

    reset: () => {
      set(initialState);
    },
  }),
  {
    name: 'product-group-store',
  }
));

// Selectors
export const useProductGroups = () => useProductGroupStore((state) => state.productGroups);
export const useCurrentProductGroup = () => useProductGroupStore((state) => state.currentProductGroup);
export const useProductGroupLoading = () => useProductGroupStore((state) => state.isLoading);
export const useProductGroupError = () => useProductGroupStore((state) => state.error);
export const useProductGroupFilters = () => useProductGroupStore((state) => state.filters);
export const useProductGroupPagination = () => useProductGroupStore((state) => state.pagination);
export const useSelectedProductGroups = () => useProductGroupStore((state) => state.selectedProductGroups);