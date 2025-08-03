import React from 'react';
import { useParams } from 'react-router-dom';
import ProductGroupForm from '../components/product-group-form';

export default function EditProductGroupPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Product group ID not found</p>
      </div>
    );
  }

  return <ProductGroupForm mode="edit" productGroupId={id} />;
}