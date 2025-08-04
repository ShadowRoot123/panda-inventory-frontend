import React from 'react';
import { PageHeader } from '@/components/ui/page-header';
import { OrderList } from '@/features/pos/components/order-list';
import { IconReceipt } from '@tabler/icons-react';

export default function OrdersPage() {
  return (
    <div className="space-y-6">
    
      
      <OrderList />
    </div>
  );
}