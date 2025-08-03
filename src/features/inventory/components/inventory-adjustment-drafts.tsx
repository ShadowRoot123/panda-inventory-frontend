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
  IconCheck,
  IconFileText,
  IconSend,
} from '@tabler/icons-react';
import {
  useInventoryAdjustmentStore,
  useDrafts,
  useAdjustmentLoading,
  useAdjustmentError,
  useSelectedAdjustments,
  useAdjustmentAdjusting,
  useDraftSaving,
} from '../stores/inventory-adjustment-store';
import type { InventoryAdjustment } from '@/types/inventory';

export default function InventoryAdjustmentDrafts() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');

  const drafts = useDrafts();
  const isLoading = useAdjustmentLoading();
  const error = useAdjustmentError();
  const selectedAdjustments = useSelectedAdjustments();
  const isAdjusting = useAdjustmentAdjusting();
  const isSavingDraft = useDraftSaving();

  const {
    fetchDrafts,
    deleteDraft,
    convertDraftToAdjustment,
    setSelectedAdjustments,
    toggleAdjustmentSelection,
    clearSelection,
    clearError,
  } = useInventoryAdjustmentStore();

  useEffect(() => {
    fetchDrafts();
  }, [fetchDrafts]);

  useEffect(() => {
    if (error) {
      console.error('Drafts error:', error);
      clearError();
    }
  }, [error, clearError]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this draft?')) {
      await deleteDraft(id);
    }
  };

  const handleConvertToAdjustment = async (id: string) => {
    if (window.confirm('Are you sure you want to convert this draft to a final adjustment? This action cannot be undone.')) {
      await convertDraftToAdjustment(id);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedAdjustments.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedAdjustments.length} drafts?`)) {
      for (const id of selectedAdjustments) {
        await deleteDraft(id);
      }
      clearSelection();
    }
  };

  const handleSelectAll = () => {
    if (selectedAdjustments.length === drafts.length) {
      clearSelection();
    } else {
      setSelectedAdjustments(drafts.map(draft => draft.id));
    }
  };

  const filteredDrafts = drafts.filter(draft => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      draft.reason.toLowerCase().includes(query) ||
      draft.description?.toLowerCase().includes(query) ||
      draft.reference_number.toLowerCase().includes(query)
    );
  });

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
      <Card>
        <CardHeader>
          <CardTitle>Loading Drafts...</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <IconFileText className="h-5 w-5" />
              Inventory Adjustment Drafts
            </CardTitle>
            <Button onClick={() => navigate('/inventory/adjustments/new')}>
              <IconPlus className="h-4 w-4 mr-2" />
              New Draft
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Search and Actions */}
            <div className="flex items-center justify-between gap-4">
              <div className="relative flex-1 max-w-sm">
                <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Search drafts..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              {selectedAdjustments.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {selectedAdjustments.length} selected
                  </span>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleBulkDelete}
                    disabled={isAdjusting}
                  >
                    <IconTrash className="h-4 w-4 mr-2" />
                    Delete Selected
                  </Button>
                </div>
              )}
            </div>

            {/* Drafts Table */}
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-12">
                      <Checkbox
                        checked={selectedAdjustments.length === filteredDrafts.length && filteredDrafts.length > 0}
                        onCheckedChange={handleSelectAll}
                      />
                    </TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Created By</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredDrafts.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                        {searchQuery ? 'No drafts found matching your search.' : 'No drafts found. Create your first draft to get started.'}
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredDrafts.map((draft) => (
                      <TableRow key={draft.id}>
                        <TableCell>
                          <Checkbox
                            checked={selectedAdjustments.includes(draft.id)}
                            onCheckedChange={() => toggleAdjustmentSelection(draft.id)}
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          <button
                            onClick={() => navigate(`/inventory/adjustments/${draft.id}`)}
                            className="text-primary hover:underline"
                          >
                            {draft.reference_number}
                          </button>
                        </TableCell>
                        <TableCell>
                          {new Date(draft.date).toLocaleDateString()}
                        </TableCell>
                        <TableCell>{draft.reason}</TableCell>
                        <TableCell>{getTypeBadge(draft.type)}</TableCell>
                        <TableCell>{draft.adjustment_items?.length || 0}</TableCell>
                        <TableCell>{draft.created_by}</TableCell>
                        <TableCell>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <IconDotsVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem
                                onClick={() => navigate(`/inventory/adjustments/${draft.id}/edit`)}
                              >
                                <IconEdit className="h-4 w-4 mr-2" />
                                Edit Draft
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleConvertToAdjustment(draft.id)}
                                disabled={isAdjusting}
                              >
                                <IconSend className="h-4 w-4 mr-2" />
                                Convert to Adjustment
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(draft.id)}
                                className="text-destructive"
                              >
                                <IconTrash className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}