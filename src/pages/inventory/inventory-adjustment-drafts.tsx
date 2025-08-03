import React from 'react';
import { InventoryAdjustmentDrafts } from '@/features/inventory/components';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { IconPlus, IconArrowLeft } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

export default function InventoryAdjustmentDraftsPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Adjustment Drafts"
        description="Manage your draft inventory adjustments before finalizing them."
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate('/inventory/adjustments')}
            >
              <IconArrowLeft className="h-4 w-4 mr-2" />
              Back to Adjustments
            </Button>
            <Button onClick={() => navigate('/inventory/adjustments/new')}>
              <IconPlus className="h-4 w-4 mr-2" />
              New Draft
            </Button>
          </div>
        }
      />
      <InventoryAdjustmentDrafts />
    </div>
  );
}