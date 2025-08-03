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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  IconPlus,
  IconSearch,
  IconEdit,
  IconTrash,
  IconDotsVertical,
  IconCheck,
  IconFileText,
} from '@tabler/icons-react';
import {
  useInventoryAdjustmentStore,
  useAdjustments,
  useAdjustmentLoading,
  useAdjustmentError,
  useSelectedAdjustments,
  useAdjustmentAdjusting,
} from '../stores/inventory-adjustment-store';
import type { InventoryAdjustment } from '@/types/inventory';

export default function InventoryAdjustmentList() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const adjustments = useAdjustments();
  const isLoading = useAdjustmentLoading();
  const error = useAdjustmentError();
  const selectedAdjustments = useSelectedAdjustments();
  const isAdjusting = useAdjustmentAdjusting();

  const {
    fetchAdjustments,
    deleteAdjustment,
    adjustInventory,
    searchAdjustments,
    setSelectedAdjustments,
    toggleAdjustmentSelection,
    clearSelection,
    clearError,
  } = useInventoryAdjustmentStore();

  useEffect(() => {
    fetchAdjustments();
  }, [fetchAdjustments]);

  useEffect(() => {
    if (error) {
      console.error('Adjustment error:', error);
      clearError();
    }
  }, [error, clearError]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      searchAdjustments(query);
    } else {
      fetchAdjustments();
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this adjustment?')) {
      await deleteAdjustment(id);
    }
  };

  const handleAdjust = async (id: string) => {
    if (window.confirm('Are you sure you want to apply this adjustment? This action cannot be undone.')) {
      await adjustInventory(id);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedAdjustments.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedAdjustments.length} adjustments?`)) {
      for (const id of selectedAdjustments) {
        await deleteAdjustment(id);
      }
      clearSelection();
    }
  };

  const handleSelectAll = () => {
    if (selectedAdjustments.length === adjustments.length) {
      clearSelection();
    } else {
      setSelectedAdjustments(adjustments.map(adj => adj.id));
    }
  };

  const filteredAdjustments = adjustments.filter(adjustment => {
    const matchesStatus = statusFilter === 'all' || adjustment.status === statusFilter;
    const matchesType = typeFilter === 'all' || adjustment.type === typeFilter;
    return matchesStatus && matchesType;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return <Badge variant="secondary">Draft</Badge>;
      case 'ADJUSTED':
        return <Badge variant="default">Adjusted</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'Value':
        return <Badge variant="outline">Value</Badge>;
      case 'Quantity':
        return <Badge variant="outline">Quantity</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading adjustments...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
     

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Adjustments</CardTitle>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <IconSearch className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search adjustments..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-8 w-64"
                />
              </div>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="DRAFT">Draft</SelectItem>
                  <SelectItem value="ADJUSTED">Adjusted</SelectItem>
                </SelectContent>
              </Select>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="Value">Value</SelectItem>
                  <SelectItem value="Quantity">Quantity</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          {selectedAdjustments.length > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">
                {selectedAdjustments.length} selected
              </span>
              <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                <IconTrash className="mr-2 h-4 w-4" />
                Delete Selected
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {filteredAdjustments.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No adjustments found.</p>
              <Button 
                className="mt-4" 
                onClick={() => navigate('/inventory/adjustments/new')}
              >
                <IconPlus className="mr-2 h-4 w-4" />
                Create Your First Adjustment
              </Button>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedAdjustments.length === adjustments.length}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Created By</TableHead>
                  <TableHead>Items</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAdjustments.map((adjustment) => (
                  <TableRow key={adjustment.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedAdjustments.includes(adjustment.id)}
                        onCheckedChange={() => toggleAdjustmentSelection(adjustment.id)}
                      />
                    </TableCell>
                    <TableCell>
                      {new Date(adjustment.date).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <code className="text-sm bg-muted px-2 py-1 rounded">
                        {adjustment.reference_number}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{adjustment.reason}</div>
                        {adjustment.description && (
                          <div className="text-sm text-muted-foreground">
                            {adjustment.description}
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{getTypeBadge(adjustment.type)}</TableCell>
                    <TableCell>{getStatusBadge(adjustment.status)}</TableCell>
                    <TableCell>{adjustment.created_by}</TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground">
                        {adjustment.adjustment_items?.length || 0} items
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
                            onClick={() => navigate(`/inventory/adjustments/${adjustment.id}`)}
                          >
                            <IconFileText className="mr-2 h-4 w-4" />
                            View Details
                          </DropdownMenuItem>
                          {adjustment.status === 'DRAFT' && (
                            <>
                              <DropdownMenuItem
                                onClick={() => navigate(`/inventory/adjustments/${adjustment.id}/edit`)}
                              >
                                <IconEdit className="mr-2 h-4 w-4" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleAdjust(adjustment.id)}
                                disabled={isAdjusting}
                              >
                                <IconCheck className="mr-2 h-4 w-4" />
                                Apply Adjustment
                              </DropdownMenuItem>
                            </>
                          )}
                          <DropdownMenuItem
                            onClick={() => handleDelete(adjustment.id)}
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