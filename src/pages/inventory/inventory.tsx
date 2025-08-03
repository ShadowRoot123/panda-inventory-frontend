import React from 'react';
import { InventoryList } from '@/features/inventory/components';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { IconPlus } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

export default function InventoryPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Inventory"
        description="Manage product inventory across all locations"
        action={
          <Button onClick={() => navigate('/inventory/new')}>
            <IconPlus className="mr-2 h-4 w-4" />
            Add Inventory
          </Button>
        }
      />
      <InventoryList />
    </div>
  );
}