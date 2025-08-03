import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  useProductGroupStore,
  useCurrentProductGroup,
  useProductGroupLoading,
} from '../stores/product-group-store';
import {
  IconArrowLeft,
  IconEdit,
  IconTrash,
  IconTag,
  IconList,
} from '@tabler/icons-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

export default function ProductGroupDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  // Store state
  const currentProductGroup = useCurrentProductGroup();
  const isLoading = useProductGroupLoading();

  // Store actions
  const { fetchProductGroup, deleteProductGroup, setCurrentProductGroup } = useProductGroupStore();

  useEffect(() => {
    if (id) {
      fetchProductGroup(id);
    }

    return () => {
      setCurrentProductGroup(null);
    };
  }, [id, fetchProductGroup, setCurrentProductGroup]);

  const handleDelete = async () => {
    if (!id || !currentProductGroup) return;

    try {
      await deleteProductGroup(id);
      toast.success('Success', 'Product group deleted successfully');
      navigate('/product-groups');
    } catch (error) {
      toast.error('Error', 'Failed to delete product group');
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading product group...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!currentProductGroup) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">Product group not found</p>
            <Button onClick={() => navigate('/product-groups')}>Back to Product Groups</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" size="sm" onClick={() => navigate('/product-groups')}>
            <IconArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{currentProductGroup.name}</h1>
            <p className="text-muted-foreground">
              Product Group • Created {new Date(currentProductGroup.created_at).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            onClick={() => navigate(`/product-groups/${id}/edit`)}
          >
            <IconEdit className="mr-2 h-4 w-4" />
            Edit
          </Button>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive">
                <IconTrash className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Product Group</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete "{currentProductGroup.name}"? This action cannot be undone.
                  All products in this group will need to be reassigned.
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
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Information */}
        <div className="lg:col-span-2 space-y-6">
          {/* Basic Information */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <IconTag className="mr-2 h-5 w-5" />
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Name</label>
                  <p className="text-sm font-medium">{currentProductGroup.name}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Category ID</label>
                  <p className="text-sm font-medium">{currentProductGroup.category_id}</p>
                </div>
              </div>

              {currentProductGroup.description && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Description</label>
                  <p className="text-sm">{currentProductGroup.description}</p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Created</label>
                  <p className="text-sm">{new Date(currentProductGroup.created_at).toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
                  <p className="text-sm">{new Date(currentProductGroup.updated_at).toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Variant Options */}
          {currentProductGroup.variant_options && Object.keys(currentProductGroup.variant_options).length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <IconList className="mr-2 h-5 w-5" />
                  Variant Options
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {Object.entries(currentProductGroup.variant_options).map(([key, values]) => (
                  <div key={key} className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">{key}</label>
                    <div className="flex flex-wrap gap-2">
                      {values.map((value, index) => (
                        <Badge key={index} variant="secondary">
                          {value}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Image */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <IconTrash className="mr-2 h-5 w-5" />
                Image
              </CardTitle>
            </CardHeader>
            <CardContent>
              {currentProductGroup.image_uri ? (
                <div className="space-y-2">
                  <img
                    src={currentProductGroup.image_uri}
                    alt={currentProductGroup.name}
                    className="w-full h-48 object-cover rounded-lg border"
                    onError={(e) => {
                      const target = e.target as HTMLImageElement;
                      target.style.display = 'none';
                      target.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div className="hidden flex items-center justify-center h-48 bg-muted rounded-lg border">
                    <div className="text-center text-muted-foreground">
                      <IconTrash className="mx-auto h-8 w-8 mb-2" />
                      <p className="text-sm">Failed to load image</p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground break-all">
                    {currentProductGroup.image_uri}
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-center h-48 bg-muted rounded-lg border">
                  <div className="text-center text-muted-foreground">
                    <IconTrash className="mx-auto h-8 w-8 mb-2" />
                    <p className="text-sm">No image</p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Stats</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Variant Types</span>
                <span className="text-sm font-medium">
                  {currentProductGroup.variant_options
                    ? Object.keys(currentProductGroup.variant_options).length
                    : 0}
                </span>
              </div>
              <Separator />
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Total Variants</span>
                <span className="text-sm font-medium">
                  {currentProductGroup.variant_options
                    ? Object.values(currentProductGroup.variant_options).reduce(
                        (total, values) => total + values.length,
                        0
                      )
                    : 0}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}