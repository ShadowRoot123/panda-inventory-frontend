import React from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { POSInterface } from '@/features/pos/components/pos-interface';
import { IconCash } from '@tabler/icons-react';

export default function POSPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Point of Sale"
        description="Process sales transactions and manage orders"
        icon={<IconCash className="h-6 w-6" />}
      />
      
      <POSInterface />
    </div>
  );
}