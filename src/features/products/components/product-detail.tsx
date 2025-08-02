import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import {
  useProductStore,
  useCurrentProduct,
  useProductLoading,
  useProductError,
} from '../stores/product-store';
import {
  IconArrowLeft,
  IconEdit,
  IconTrash,
  IconPackage,
  IconCurrency,
  IconTag,
  IconRuler,
  IconBrandApple,
} from '@tabler/icons-react';

export default function ProductDetail() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();

  const currentProduct = useCurrentProduct();
  const isLoading = useProductLoading();
  const error = useProductError();

  const {
    fetchProduct,
    deleteProduct,
    setCurrentProduct,
    clearError,
  } = useProductStore();

  useEffect(() => {
    if (id) {
      fetchProduct(id);
    }
    return () => {
      setCurrentProduct(null);
    };
  }, [id, fetchProduct, setCurrentProduct]);

  useEffect(() => {
    if (error) {
      toast.error('Error', error);
      clearError();
    }
  }, [error, toast, clearError]);

  const handleDelete = async () => {
    if (currentProduct && window.confirm(`Are you sure you want to delete "${currentProduct.name}"?`)) {
      await deleteProduct(currentProduct.id);
      toast.success('Success', 'Product deleted successfully');
      navigate('/products');
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'ETB',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading product...</div>
      </div>
    );
  }

  if (!currentProduct) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <div className="text-muted-foreground mb-4">Product not found</div>
        <Button onClick={() => navigate('/products')}>
          <IconArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/products')}>
            <IconArrowLeft className="mr-2 h-4 w-4" />
            Back to Products
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{currentProduct.name}</h1>
            <p className="text-muted-foreground">Product Details</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button onClick={() => navigate(`/products/${currentProduct.id}/edit`)}>
            <IconEdit className="mr-2 h-4 w-4" />
            Edit
          </Button>
          <Button variant="destructive" onClick={handleDelete}>
            <IconTrash className="mr-2 h-4 w-4" />
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Product Image */}
        <Card className="lg:col-span-1">
          <CardContent className="p-6">
            {currentProduct.image_uri ? (
              <img
                src={currentProduct.image_uri}
                alt={currentProduct.name}
                className="w-full h-64 object-cover rounded-lg"
              />
            ) : (
              <div className="w-full h-64 bg-muted rounded-lg flex items-center justify-center">
                <IconPackage className="h-16 w-16 text-muted-foreground" />
              </div>
            )}
          </CardContent>
        </Card>

        {/* Product Information */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Product Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Product Name</label>
                  <p className="text-lg font-semibold">{currentProduct.name}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">SKU</label>
                  <div className="flex items-center space-x-2">
                    <IconTag className="h-4 w-4 text-muted-foreground" />
                    <Badge variant="outline">{currentProduct.sku}</Badge>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Brand</label>
                  <div className="flex items-center space-x-2">
                    <IconBrandApple className="h-4 w-4 text-muted-foreground" />
                    <p>{currentProduct.brand || 'Not specified'}</p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Unit</label>
                  <div className="flex items-center space-x-2">
                    <IconPackage className="h-4 w-4 text-muted-foreground" />
                    <p>{currentProduct.unit}</p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Price</label>
                  <div className="flex items-center space-x-2">
                    <IconCurrency className="h-4 w-4 text-muted-foreground" />
                    <p className="text-lg font-semibold text-green-600">
                      {formatCurrency(currentProduct.price)}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Cost Price</label>
                  <div className="flex items-center space-x-2">
                    <IconCurrency className="h-4 w-4 text-muted-foreground" />
                    <p className="text-lg font-semibold text-orange-600">
                      {formatCurrency(currentProduct.cost_price)}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Size</label>
                  <div className="flex items-center space-x-2">
                    <IconRuler className="h-4 w-4 text-muted-foreground" />
                    <p>{currentProduct.size || 'Not specified'}</p>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-muted-foreground">Variant Type</label>
                  <p>{currentProduct.variant_type || 'Not specified'}</p>
                </div>
              </div>
            </div>

            {currentProduct.description && (
              <>
                <Separator />
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Description</label>
                  <p className="mt-2 text-sm leading-relaxed">{currentProduct.description}</p>
                </div>
              </>
            )}

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Product Group ID</label>
                <p className="font-mono text-sm">{currentProduct.product_group_id}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Organization ID</label>
                <p className="font-mono text-sm">{currentProduct.organization_id}</p>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Created At</label>
                <p className="text-sm">{formatDate(currentProduct.created_at)}</p>
              </div>

              <div>
                <label className="text-sm font-medium text-muted-foreground">Updated At</label>
                <p className="text-sm">{formatDate(currentProduct.updated_at)}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Additional Information */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {formatCurrency(currentProduct.price - currentProduct.cost_price)}
              </div>
              <div className="text-sm text-muted-foreground">Profit Margin</div>
            </div>

            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {(((currentProduct.price - currentProduct.cost_price) / currentProduct.price) * 100).toFixed(1)}%
              </div>
              <div className="text-sm text-muted-foreground">Profit Percentage</div>
            </div>

            <div className="text-center p-4 bg-muted/50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {currentProduct.id}
              </div>
              <div className="text-sm text-muted-foreground">Product ID</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}