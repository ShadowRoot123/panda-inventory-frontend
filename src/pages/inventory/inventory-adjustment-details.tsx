import React from 'react';
import { useParams } from 'react-router-dom';
import { InventoryAdjustmentDetails } from '@/features/inventory/components';
import { PageHeader } from '@/components/ui/page-header';

export default function InventoryAdjustmentDetailsPage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return (
      <div className="space-y-6">
        <PageHeader
          title="Inventory Adjustment Not Found"
          description="The requested inventory adjustment could not be found."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Adjustment Details"
        description="View and manage inventory adjustment information"
      />
      <InventoryAdjustmentDetails adjustmentId={id} />
    </div>
  );
}