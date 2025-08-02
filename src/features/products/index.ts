// Components
export { default as ProductsList } from './components/products-list';
export { default as ProductForm } from './components/product-form';
export { default as ProductDetail } from './components/product-detail';

// Pages
export { default as ProductsPage } from './pages/products';

// Stores
export {
  useProductStore,
  useProducts,
  useCurrentProduct,
  useProductLoading,
  useProductError,
  useProductFilters,
  useProductPagination,
  useSelectedProducts,
} from './stores/product-store';

// Types
export type {
  Product,
  ProductGroup,
  CreateProductRequest,
  UpdateProductRequest,
  ProductFilters,
  ProductsResponse,
} from '../../types/product';