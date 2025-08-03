import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  useProductStore,
  useCurrentProduct,
  useProductCreating,
  useProductUpdating,
  useProductLoading,
  useProductError,
} from '../stores/product-store';
import { useInventoryStore, useLocations } from '../../inventory/stores/inventory-store';
import type { CreateProductRequest, UpdateProductRequest } from '@/types/product';
import type { CreateInventoryRequest } from '@/types/inventory';
import { IconArrowLeft, IconDeviceFloppy, IconPackage } from '@tabler/icons-react';

const productSchema = z.object({
  name: z.string().min(1, 'Product name is required'),
  description: z.string().optional(),
  sku: z.string().min(1, 'SKU is required'),
  brand: z.string().optional(),
  size: z.string().optional(),
  unit: z.string().min(1, 'Unit is required'),
  price: z.number().min(0, 'Price must be a positive number'),
  cost_price: z.number().min(0, 'Cost price must be a positive number'),
  image_uri: z.string().url().optional().or(z.literal('')),
  product_group_id: z.string().optional(),
  variant_type: z.string().optional(),
  // Inventory fields
  create_inventory: z.boolean().default(false),
  location_id: z.string().optional(),
  initial_quantity: z.number().min(0, 'Quantity must be non-negative').optional(),
  reorder_level: z.number().min(0, 'Reorder level must be non-negative').optional(),
}).refine((data) => {
  if (data.create_inventory) {
    return data.location_id && data.initial_quantity !== undefined;
  }
  return true;
}, {
  message: 'Location and initial quantity are required when creating inventory',
  path: ['location_id'],
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductFormProps {
  mode: 'create' | 'edit';
}

export default function ProductForm({ mode }: ProductFormProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [createInventoryEnabled, setCreateInventoryEnabled] = useState(false);

  const currentProduct = useCurrentProduct();
  const isCreating = useProductCreating();
  const isUpdating = useProductUpdating();
  const isLoading = useProductLoading();
  const error = useProductError();
  const locations = useLocations();

  const {
    fetchProduct,
    createProduct,
    updateProduct,
    setCurrentProduct,
    clearError,
  } = useProductStore();

  const {
    fetchLocations,
    createInventory,
  } = useInventoryStore();

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: '',
      description: '',
      sku: '',
      brand: '',
      size: '',
      unit: '',
      price: 0,
      cost_price: 0,
      image_uri: '',
      product_group_id: '',
      variant_type: '',
      create_inventory: false,
      location_id: '',
      initial_quantity: 0,
      reorder_level: 0,
    },
  });

  useEffect(() => {
    if (mode === 'edit' && id) {
      fetchProduct(id);
    }
    // Fetch locations for inventory creation
    fetchLocations();
    
    return () => {
      setCurrentProduct(null);
      clearError();
    };
  }, [mode, id, fetchProduct, setCurrentProduct, clearError, fetchLocations]);

  useEffect(() => {
    if (mode === 'edit' && currentProduct) {
      form.reset({
        name: currentProduct.name,
        description: currentProduct.description || '',
        sku: currentProduct.sku,
        brand: currentProduct.brand || '',
        size: currentProduct.size || '',
        unit: currentProduct.unit,
        price: currentProduct.price,
        cost_price: currentProduct.cost_price,
        image_uri: currentProduct.image_uri || '',
        product_group_id: currentProduct.product_group_id,
        variant_type: currentProduct.variant_type || '',
      });
    }
  }, [currentProduct, form, mode]);

  useEffect(() => {
    if (error) {
      toast.error('Error', error);
      clearError();
    }
  }, [error, toast, clearError]);

  const onSubmit = async (data: ProductFormData) => {
    try {
      let productId: string;
      
      if (mode === 'create') {
        const productData: CreateProductRequest = {
          name: data.name,
          description: data.description || undefined,
          sku: data.sku,
          brand: data.brand || undefined,
          size: data.size || undefined,
          unit: data.unit,
          price: data.price,
          cost_price: data.cost_price,
          image_uri: data.image_uri || undefined,
          product_group_id: data.product_group_id?.trim() === '' ? undefined : data.product_group_id,
          variant_type: data.variant_type || undefined,
        };
        const createdProduct = await createProduct(productData);
        productId = createdProduct.id;
        
        // Create inventory if enabled
        if (data.create_inventory && data.location_id && data.initial_quantity !== undefined) {
          const inventoryData: CreateInventoryRequest = {
            product_id: productId,
            location_id: data.location_id,
            quantity: data.initial_quantity,
            reorder_level: data.reorder_level || 0,
            unit_cost: data.cost_price,
          };
          await createInventory(inventoryData);
        }
        
        toast({
          title: 'Success',
          description: data.create_inventory 
            ? 'Product and inventory created successfully'
            : 'Product created successfully',
        });
      } else if (mode === 'edit' && id) {
        const productData: UpdateProductRequest = {
          name: data.name,
          description: data.description || undefined,
          sku: data.sku,
          brand: data.brand || undefined,
          size: data.size || undefined,
          unit: data.unit,
          price: data.price,
          cost_price: data.cost_price,
          image_uri: data.image_uri || undefined,
          product_group_id: data.product_group_id?.trim() === '' ? undefined : data.product_group_id,
          variant_type: data.variant_type || undefined,
        };
        await updateProduct(id, productData);
        toast({
          title: 'Success',
          description: 'Product updated successfully',
        });
      }
      navigate('/products');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save product',
        variant: 'destructive',
      });
    }
  };

  const isSubmitting = isCreating || isUpdating;

  if (mode === 'edit' && isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading product...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => navigate('/products')}>
          <IconArrowLeft className="mr-2 h-4 w-4" />
          Back to Products
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {mode === 'create' ? 'Create Product' : 'Edit Product'}
          </h1>
          <p className="text-muted-foreground">
            {mode === 'create'
              ? 'Add a new product to your inventory'
              : 'Update product information'}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Product Information</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product Name *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter product name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="sku"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SKU *</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter SKU" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="brand"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Brand</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter brand" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="unit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Unit *</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., pcs, kg, liter" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Price *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="cost_price"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cost Price *</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="0.00"
                          {...field}
                          onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="size"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Size</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter size" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="variant_type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Variant Type</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Red L F" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Enter product description"
                        className="min-h-[100px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="image_uri"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URL</FormLabel>
                    <FormControl>
                      <Input placeholder="https://example.com/image.jpg" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="product_group_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Product Group ID</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter product group ID" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {mode === 'create' && (
                <>
                  <div className="col-span-full">
                    <FormField
                      control={form.control}
                      name="create_inventory"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                          <FormControl>
                            <Checkbox
                              checked={field.value}
                              onCheckedChange={(checked) => {
                                field.onChange(checked);
                                setCreateInventoryEnabled(!!checked);
                              }}
                            />
                          </FormControl>
                          <div className="space-y-1 leading-none">
                            <FormLabel>
                              Create initial inventory
                            </FormLabel>
                            <p className="text-sm text-muted-foreground">
                              Add this product to a location with initial stock
                            </p>
                          </div>
                        </FormItem>
                      )}
                    />
                  </div>

                  {createInventoryEnabled && (
                    <>
                      <FormField
                        control={form.control}
                        name="location_id"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location *</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Select a location" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {locations.map((location) => (
                                  <SelectItem key={location.id} value={location.id}>
                                    {location.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="initial_quantity"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Initial Quantity *</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                placeholder="0"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="reorder_level"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Reorder Level</FormLabel>
                            <FormControl>
                              <Input
                                type="number"
                                min="0"
                                placeholder="0"
                                {...field}
                                onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </>
                  )}
                </>
              )}

              <div className="flex items-center space-x-4">
                <Button type="submit" disabled={isSubmitting}>
                  {createInventoryEnabled ? (
                    <IconPackage className="mr-2 h-4 w-4" />
                  ) : (
                    <IconDeviceFloppy className="mr-2 h-4 w-4" />
                  )}
                  {isSubmitting
                     ? mode === 'create'
                       ? (createInventoryEnabled ? 'Creating Product & Inventory...' : 'Creating Product...')
                       : 'Updating Product...'
                     : mode === 'create'
                     ? (createInventoryEnabled ? 'Create Product & Inventory' : 'Create Product')
                     : 'Update Product'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/products')}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}