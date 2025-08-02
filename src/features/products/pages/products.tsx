import { Routes, Route } from 'react-router-dom';
import ProductsList from '../components/products-list';
import ProductForm from '../components/product-form';
import ProductDetail from '../components/product-detail';

export default function ProductsPage() {
  return (
    <div className="container mx-auto py-6">
      <Routes>
        <Route index element={<ProductsList />} />
        <Route path="new" element={<ProductForm mode="create" />} />
        <Route path=":id" element={<ProductDetail />} />
        <Route path=":id/edit" element={<ProductForm mode="edit" />} />
      </Routes>
    </div>
  );
}