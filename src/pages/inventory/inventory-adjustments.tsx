import React from 'react';
import { InventoryAdjustmentList } from '@/features/inventory/components';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { IconPlus, IconFileText } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

export default function InventoryAdjustmentsPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory Adjustments"
        description="Manage inventory adjustments and stock corrections"
        action={
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => navigate('/inventory/adjustments/drafts')}
            >
              <IconFileText className="mr-2 h-4 w-4" />
              View Drafts
            </Button>
            <Button onClick={() => navigate('/inventory/adjustments/new')}>
              <IconPlus className="mr-2 h-4 w-4" />
              New Adjustment
            </Button>
          </div>
        }
      />
      <InventoryAdjustmentList />
    </div>
  );
}