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
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  useProductGroupStore,
  useProductGroups,
  useProductGroupLoading,
  useProductGroupError,
  useSelectedProductGroups,
  useProductGroupPagination,
} from '../stores/product-group-store';
import type { ProductGroup } from '@/types/product';
import {
  IconPlus,
  IconSearch,
  IconEdit,
  IconTrash,
  IconEye,
  IconDotsVertical,
  IconFilter,
} from '@tabler/icons-react';

export default function ProductGroupsList() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [productGroupToDelete, setProductGroupToDelete] = useState<ProductGroup | null>(null);
  const [bulkDeleteDialogOpen, setBulkDeleteDialogOpen] = useState(false);

  // Store state
  const productGroups = useProductGroups();
  const isLoading = useProductGroupLoading();
  const error = useProductGroupError();
  const selectedProductGroups = useSelectedProductGroups();
  const pagination = useProductGroupPagination();

  // Store actions
  const {
    fetchProductGroups,
    deleteProductGroup,
    bulkDeleteProductGroups,
    searchProductGroups,
    setSelectedProductGroups,
    toggleProductGroupSelection,
    clearSelection,
    clearError,
    setFilters,
  } = useProductGroupStore();

  useEffect(() => {
    fetchProductGroups();
  }, [fetchProductGroups]);

  useEffect(() => {
    if (error) {
      toast.error('Error', error);
      clearError();
    }
  }, [error, toast, clearError]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      await searchProductGroups(searchQuery.trim());
    } else {
      await fetchProductGroups();
    }
  };

  const handleDelete = async () => {
    if (!productGroupToDelete) return;

    try {
      await deleteProductGroup(productGroupToDelete.id);
      toast.success('Success', 'Product group deleted successfully');
      setDeleteDialogOpen(false);
      setProductGroupToDelete(null);
    } catch (err) {
      toast.error('Error', 'Failed to delete product group');
    }
  };

  const handleBulkDelete = async () => {
    try {
      await bulkDeleteProductGroups(selectedProductGroups);
      toast.success('Success', `${selectedProductGroups.length} product groups deleted successfully`);
      clearSelection();
      setBulkDeleteDialogOpen(false);
    } catch (err) {
      toast.error('Error', 'Failed to delete product groups');
    }
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedProductGroups(productGroups.map((pg) => pg.id));
    } else {
      clearSelection();
    }
  };

  const handlePageChange = (page: number) => {
    setFilters({ page });
    fetchProductGroups({ page });
  };

  const formatVariantOptions = (variantOptions?: Record<string, string[]>) => {
    if (!variantOptions || Object.keys(variantOptions).length === 0) {
      return 'None';
    }
    
    return Object.entries(variantOptions)
      .map(([key, values]) => `${key}: ${values.join(', ')}`)
      .join(' | ');
  };

  const isAllSelected = productGroups.length > 0 && selectedProductGroups.length === productGroups.length;
  const isIndeterminate = selectedProductGroups.length > 0 && selectedProductGroups.length < productGroups.length;

  if (isLoading && productGroups.length === 0) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading product groups...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Product Groups</h1>
          <p className="text-muted-foreground">
            Manage your product groups and their variants
          </p>
        </div>
        <Button onClick={() => navigate('/product-groups/new')}>
          <IconPlus className="mr-2 h-4 w-4" />
          New Product Group
        </Button>
      </div>

      {/* Search and Actions */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Product Groups</CardTitle>
            <div className="flex items-center space-x-2">
              {selectedProductGroups.length > 0 && (
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => setBulkDeleteDialogOpen(true)}
                >
                  <IconTrash className="mr-2 h-4 w-4" />
                  Delete Selected ({selectedProductGroups.length})
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <form onSubmit={handleSearch} className="flex items-center space-x-2 mb-4">
            <div className="relative flex-1">
              <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search product groups..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit" variant="outline">
              <IconFilter className="mr-2 h-4 w-4" />
              Search
            </Button>
          </form>

          {/* Table */}
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={isAllSelected}
                      onCheckedChange={handleSelectAll}
                      aria-label="Select all"
                      className={isIndeterminate ? 'data-[state=checked]:bg-primary' : ''}
                    />
                  </TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Variant Options</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="w-12">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {productGroups.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8">
                      <div className="text-muted-foreground">
                        {searchQuery ? 'No product groups found matching your search.' : 'No product groups found.'}
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  productGroups.map((productGroup) => (
                    <TableRow key={productGroup.id}>
                      <TableCell>
                        <Checkbox
                          checked={selectedProductGroups.includes(productGroup.id)}
                          onCheckedChange={() => toggleProductGroupSelection(productGroup.id)}
                          aria-label={`Select ${productGroup.name}`}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          {productGroup.image_uri && (
                            <img
                              src={productGroup.image_uri}
                              alt={productGroup.name}
                              className="h-10 w-10 rounded-md object-cover"
                            />
                          )}
                          <div>
                            <div className="font-medium">{productGroup.name}</div>
                            <div className="text-sm text-muted-foreground">ID: {productGroup.id}</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={productGroup.description}>
                          {productGroup.description || 'No description'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{productGroup.category_id}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-xs truncate" title={formatVariantOptions(productGroup.variant_options)}>
                          {formatVariantOptions(productGroup.variant_options)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-muted-foreground">
                          {new Date(productGroup.created_at).toLocaleDateString()}
                        </div>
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
                              onClick={() => navigate(`/product-groups/${productGroup.id}`)}
                            >
                              <IconEye className="mr-2 h-4 w-4" />
                              View
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => navigate(`/product-groups/${productGroup.id}/edit`)}
                            >
                              <IconEdit className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => {
                                setProductGroupToDelete(productGroup);
                                setDeleteDialogOpen(true);
                              }}
                              className="text-destructive"
                            >
                              <IconTrash className="mr-2 h-4 w-4" />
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

          {/* Pagination */}
          {pagination.total_pages > 1 && (
            <div className="flex items-center justify-between mt-4">
              <div className="text-sm text-muted-foreground">
                Showing {((pagination.page - 1) * pagination.limit) + 1} to{' '}
                {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
                {pagination.total} product groups
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                >
                  Previous
                </Button>
                <div className="flex items-center space-x-1">
                  {Array.from({ length: pagination.total_pages }, (_, i) => i + 1)
                    .filter((page) => {
                      const current = pagination.page;
                      return page === 1 || page === pagination.total_pages || (page >= current - 1 && page <= current + 1);
                    })
                    .map((page, index, array) => {
                      const showEllipsis = index > 0 && array[index - 1] !== page - 1;
                      return (
                        <React.Fragment key={page}>
                          {showEllipsis && <span className="px-2">...</span>}
                          <Button
                            variant={pagination.page === page ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => handlePageChange(page)}
                          >
                            {page}
                          </Button>
                        </React.Fragment>
                      );
                    })}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.total_pages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Dialog */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product Group</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{productGroupToDelete?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bulk Delete Dialog */}
      <AlertDialog open={bulkDeleteDialogOpen} onOpenChange={setBulkDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Product Groups</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {selectedProductGroups.length} product groups? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleBulkDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}