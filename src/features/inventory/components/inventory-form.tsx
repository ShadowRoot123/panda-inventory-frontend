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
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  useInventoryStore,
  useCurrentInventory,
  useInventoryCreating,
  useInventoryUpdating,
  useInventoryLoading,
  useInventoryError,
  useLocations,
  useLocationLoading,
} from '../stores/inventory-store';
import { useProducts, useProductStore } from '../../products/stores/product-store';
import type { CreateInventoryRequest, UpdateInventoryRequest } from '@/types/inventory';
import { IconArrowLeft, IconDeviceFloppy } from '@tabler/icons-react';

const inventorySchema = z.object({
  product_id: z.string().min(1, 'Product is required'),
  location_id: z.string().min(1, 'Location is required'),
  quantity: z.number().min(0, 'Quantity must be a positive number'),
  reorder_level: z.number().min(0, 'Reorder level must be a positive number'),
});

type InventoryFormData = z.infer<typeof inventorySchema>;

interface InventoryFormProps {
  mode: 'create' | 'edit';
}

export default function InventoryForm({ mode }: InventoryFormProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();

  const currentInventory = useCurrentInventory();
  const isCreating = useInventoryCreating();
  const isUpdating = useInventoryUpdating();
  const isLoading = useInventoryLoading();
  const error = useInventoryError();
  const locations = useLocations();
  const isLoadingLocations = useLocationLoading();
  const products = useProducts();

  const {
    fetchInventory,
    createInventory,
    updateInventory,
    setCurrentInventory,
    clearInventoryError,
    fetchLocations,
  } = useInventoryStore();

  const { fetchProducts } = useProductStore();

  const form = useForm<InventoryFormData>({
    resolver: zodResolver(inventorySchema),
    defaultValues: {
      product_id: '',
      location_id: '',
      quantity: 0,
      reorder_level: 0,
    },
  });

  useEffect(() => {
    // Fetch required data
    fetchProducts();
    fetchLocations();
    
    if (mode === 'edit' && id) {
      fetchInventory(id);
    }
    return () => {
      setCurrentInventory(null);
    };
  }, [mode, id, fetchInventory, setCurrentInventory, fetchProducts, fetchLocations]);

  useEffect(() => {
    if (mode === 'edit' && currentInventory) {
      form.reset({
        product_id: currentInventory.product.id,
        location_id: currentInventory.location.id,
        quantity: currentInventory.quantity,
        reorder_level: currentInventory.reorder_level,
      });
    }
  }, [currentInventory, form, mode]);

  useEffect(() => {
    if (error) {
      toast({
        title: 'Error',
        description: error,
        variant: 'destructive',
      });
      clearInventoryError();
    }
  }, [error, toast, clearInventoryError]);

  const onSubmit = async (data: InventoryFormData) => {
    try {
      if (mode === 'create') {
        const inventory = await createInventory(data as CreateInventoryRequest);
        if (inventory) {
          toast({
            title: 'Success',
            description: 'Inventory item created successfully',
          });
          navigate('/inventory');
        }
      } else if (mode === 'edit' && id) {
        const inventory = await updateInventory(id, data as UpdateInventoryRequest);
        if (inventory) {
          toast({
            title: 'Success',
            description: 'Inventory item updated successfully',
          });
          navigate('/inventory');
        }
      }
    } catch (error) {
      console.error('Form submission error:', error);
    }
  };

  const isSubmitting = isCreating || isUpdating;

  if (mode === 'edit' && isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading inventory...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => navigate('/inventory')}>
          <IconArrowLeft className="mr-2 h-4 w-4" />
          Back to Inventory
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {mode === 'create' ? 'Add Inventory Item' : 'Edit Inventory Item'}
          </h1>
          <p className="text-muted-foreground">
            {mode === 'create'
              ? 'Add a new item to your inventory'
              : 'Update inventory item information'}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Inventory Information</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="product_id"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Product *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select a product" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {products.map((product) => (
                            <SelectItem key={product.id} value={product.id}>
                              {product.name} ({product.sku})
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
                              {location.name} ({location.location_type})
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
                  name="quantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Quantity *</FormLabel>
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
                      <FormLabel>Reorder Level *</FormLabel>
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
              </div>

              <div className="flex items-center space-x-4">
                <Button type="submit" disabled={isSubmitting}>
                  <IconDeviceFloppy className="mr-2 h-4 w-4" />
                  {isSubmitting
                    ? mode === 'create'
                      ? 'Creating...'
                      : 'Updating...'
                    : mode === 'create'
                    ? 'Create Inventory Item'
                    : 'Update Inventory Item'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/inventory')}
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