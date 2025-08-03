import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  IconPlus,
  IconSearch,
  IconEdit,
  IconTrash,
  IconDotsVertical,
  IconMapPin,
  IconBuilding,
} from '@tabler/icons-react';
import {
  useInventoryStore,
  useLocations,
  useLocationLoading,
  useLocationError,
  useSelectedLocations,
} from '../stores/inventory-store';
import type { Location } from '@/types/inventory';

export default function LocationList() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const locations = useLocations();
  const isLoading = useLocationLoading();
  const error = useLocationError();
  const selectedLocations = useSelectedLocations();

  const {
    fetchLocations,
    deleteLocation,
    searchLocations,
    setSelectedLocations,
    toggleLocationSelection,
    clearLocationSelection,
    clearLocationError,
  } = useInventoryStore();

  useEffect(() => {
    fetchLocations();
  }, [fetchLocations]);

  useEffect(() => {
    if (error) {
      console.error('Location error:', error);
      clearLocationError();
    }
  }, [error, clearLocationError]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      searchLocations(query);
    } else {
      fetchLocations();
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this location?')) {
      await deleteLocation(id);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedLocations.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedLocations.length} locations?`)) {
      for (const id of selectedLocations) {
        await deleteLocation(id);
      }
      clearLocationSelection();
    }
  };

  const handleSelectAll = () => {
    if (selectedLocations.length === locations.length) {
      clearLocationSelection();
    } else {
      setSelectedLocations(locations.map(location => location.id));
    }
  };

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge variant="default">Active</Badge>
    ) : (
      <Badge variant="secondary">Inactive</Badge>
    );
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'Warehouse':
        return <Badge variant="outline"><IconBuilding className="mr-1 h-3 w-3" />Warehouse</Badge>;
      case 'Store':
        return <Badge variant="outline"><IconMapPin className="mr-1 h-3 w-3" />Store</Badge>;
      case 'Distribution Center':
        return <Badge variant="outline">Distribution Center</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading locations...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Locations</h1>
          <p className="text-muted-foreground">
            Manage warehouse and storage locations
          </p>
        </div>
        <Button onClick={() => navigate('/inventory/locations/new')}>
          <IconPlus className="mr-2 h-4 w-4" />
          New Location
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>All Locations</CardTitle>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <IconSearch className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search locations..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-8 w-64"
                />
              </div>
            </div>
          </div>
          {selectedLocations.length > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">
                {selectedLocations.length} selected
              </span>
              <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                <IconTrash className="mr-2 h-4 w-4" />
                Delete Selected
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {locations.length === 0 ? (
            <div className="text-center py-8">
              <IconMapPin className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground mb-4">No locations found.</p>
              <Button onClick={() => navigate('/inventory/locations/new')}>
                <IconPlus className="mr-2 h-4 w-4" />
                Create Your First Location
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedLocations.length === locations.length}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Address</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Inventory Items</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {locations.map((location) => (
                  <TableRow key={location.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedLocations.includes(location.id)}
                        onCheckedChange={() => toggleLocationSelection(location.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{location.name}</div>
                        {location.code && (
                          <div className="text-sm text-muted-foreground">
                            Code: {location.code}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getTypeBadge(location.type)}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {location.address && (
                          <div>{location.address}</div>
                        )}
                        {(location.city || location.state || location.zip_code) && (
                          <div className="text-muted-foreground">
                            {[location.city, location.state, location.zip_code]
                              .filter(Boolean)
                              .join(', ')}
                          </div>
                        )}
                        {location.country && (
                          <div className="text-muted-foreground">{location.country}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {location.phone && (
                          <div>{location.phone}</div>
                        )}
                        {location.email && (
                          <div className="text-muted-foreground">{location.email}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getStatusBadge(location.is_active)}</TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {location.inventory_count || 0} items
                      </span>
                    </TableCell>
                    <TableCell>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <IconDotsVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => navigate(`/inventory/locations/${location.id}`)}
                          >
                            <IconMapPin className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => navigate(`/inventory/locations/${location.id}/edit`)}
                          >
                            <IconEdit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => navigate(`/inventory?location=${location.id}`)}
                          >
                            <IconBuilding className="mr-2 h-4 w-4" />
                            View Inventory
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(location.id)}
                            className="text-red-600"
                          >
                            <IconTrash className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}