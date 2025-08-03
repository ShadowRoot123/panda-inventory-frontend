import React from 'react';
import { useParams } from 'react-router-dom';
import { LocationForm } from '@/features/inventory/components';
import { PageHeader } from '@/components/ui/page-header';

export default function LocationFormPage() {
  const { id } = useParams<{ id: string }>();
  const isEdit = id !== undefined && id !== 'new';

  return (
    <div className="space-y-6">
      <PageHeader
        title={isEdit ? 'Edit Location' : 'New Location'}
        description={isEdit ? 'Update location details' : 'Create a new warehouse or storage location'}
      />
      <LocationForm mode={isEdit ? 'edit' : 'create'} />
    </div>
  );
}