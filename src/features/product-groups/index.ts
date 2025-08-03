// Components
export { default as ProductGroupsList } from './components/product-groups-list';
export { default as ProductGroupForm } from './components/product-group-form';
export { default as ProductGroupDetail } from './components/product-group-detail';

// Pages
export { default as ProductGroupsPage } from './pages/product-groups-page';
export { default as CreateProductGroupPage } from './pages/create-product-group-page';
export { default as EditProductGroupPage } from './pages/edit-product-group-page';
export { default as ProductGroupDetailPage } from './pages/product-group-detail-page';

// Store
export {
  useProductGroupStore,
  useProductGroups,
  useCurrentProductGroup,
  useProductGroupLoading,
  useProductGroupError,
  useProductGroupFilters,
  useProductGroupPagination,
  useSelectedProductGroups,
} from './stores/product-group-store';

// Types (re-export from main types)
export type {
  ProductGroup,
  CreateProductGroupRequest,
  UpdateProductGroupRequest,
  ProductGroupFilters,
  ProductGroupsResponse,
} from '../../types/product';