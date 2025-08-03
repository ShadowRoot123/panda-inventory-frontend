import React from 'react';
import { useParams } from 'react-router-dom';
import { InventoryForm } from '@/features/inventory/components';
import { PageHeader } from '@/components/ui/page-header';

export default function InventoryFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = id !== undefined && id !== 'new';

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Inventory' : 'New Inventory'}
        description={isEdit ? 'Update inventory details' : 'Add a new product to inventory'}
      />
      <InventoryForm mode={isEdit ? 'edit' : 'create'} />
    </div>
  );
}