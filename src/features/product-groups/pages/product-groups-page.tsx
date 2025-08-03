import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { IconPlus } from '@tabler/icons-react';
import ProductGroupsList from '../components/product-groups-list';

export default function ProductGroupsPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Product Groups</h1>
          <p className="text-muted-foreground">
            Manage product groups and their variant configurations
          </p>
        </div>
        <Button onClick={() => navigate('/product-groups/new')}>
          <IconPlus className="mr-2 h-4 w-4" />
          New Product Group
        </Button>
      </div>

      {/* Product Groups List */}
      <ProductGroupsList />
    </div>
  );
}