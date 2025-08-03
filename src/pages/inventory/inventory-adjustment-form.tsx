import React from 'react';
import { useParams } from 'react-router-dom';
import { InventoryAdjustmentForm } from '@/features/inventory/components';
import { PageHeader } from '@/components/ui/page-header';

export default function InventoryAdjustmentFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = id !== undefined && id !== 'new';

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Inventory Adjustment' : 'New Inventory Adjustment'}
        description={isEdit ? 'Update inventory adjustment details' : 'Create a new inventory adjustment'}
      />
      <InventoryAdjustmentForm mode={isEdit ? 'edit' : 'create'} />
    </div>
  );
}