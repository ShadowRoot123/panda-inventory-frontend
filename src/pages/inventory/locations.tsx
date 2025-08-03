import React from 'react';
import { LocationList } from '@/features/inventory/components';
import { PageHeader } from '@/components/ui/page-header';
import { Button } from '@/components/ui/button';
import { IconPlus } from '@tabler/icons-react';
import { useNavigate } from 'react-router-dom';

export default function LocationsPage() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Locations"
        description="Manage warehouse and storage locations"
        action={
          <Button onClick={() => navigate('/inventory/locations/new')}>
            <IconPlus className="mr-2 h-4 w-4" />
            New Location
          </Button>
        }
      />
      <LocationList />
    </div>
  );
}