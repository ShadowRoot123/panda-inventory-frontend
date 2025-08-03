import React, { useEffect, useState } from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  useProductGroupStore,
  useCurrentProductGroup,
  useProductGroupLoading,
} from '../stores/product-group-store';
import type { ProductGroup, CreateProductGroupRequest, UpdateProductGroupRequest } from '@/types/product';
import {
  IconArrowLeft,
  IconPlus,
  IconTrash,
  IconUpload,
} from '@tabler/icons-react';

const productGroupSchema = z.object({
  name: z.string().min(1, 'Name is required').max(255, 'Name must be less than 255 characters'),
  description: z.string().optional(),
  image_uri: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  category_id: z.string().min(1, 'Category is required'),
  variant_options: z.array(z.object({
    key: z.string().min(1, 'Variant key is required'),
    values: z.array(z.string().min(1, 'Variant value cannot be empty')).min(1, 'At least one value is required'),
  })).optional(),
});

type ProductGroupFormData = z.infer<typeof productGroupSchema>;

interface ProductGroupFormProps {
  mode: 'create' | 'edit';
  productGroupId?: string;
}

export default function ProductGroupForm({ mode, productGroupId }: ProductGroupFormProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Store state
  const currentProductGroup = useCurrentProductGroup();
  const isLoading = useProductGroupLoading();

  // Store actions
  const {
    fetchProductGroup,
    createProductGroup,
    updateProductGroup,
    setCurrentProductGroup,
  } = useProductGroupStore();

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
    watch,
  } = useForm<ProductGroupFormData>({
    resolver: zodResolver(productGroupSchema),
    defaultValues: {
      name: '',
      description: '',
      image_uri: '',
      category_id: '',
      variant_options: [{ key: '', values: [''] }], // Default to one empty variant option
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variant_options',
  });

  const watchedVariantOptions = watch('variant_options');

  useEffect(() => {
    if (mode === 'edit' && productGroupId) {
      fetchProductGroup(productGroupId);
    }

    return () => {
      if (mode === 'create') {
        setCurrentProductGroup(null);
      }
    };
  }, [mode, productGroupId, fetchProductGroup, setCurrentProductGroup]);

  useEffect(() => {
    if (mode === 'edit' && currentProductGroup) {
      const variantOptions = currentProductGroup.variant_options
        ? Object.entries(currentProductGroup.variant_options).map(([key, values]) => ({
            key,
            values,
          }))
        : [];

      reset({
        name: currentProductGroup.name,
        description: currentProductGroup.description || '',
        image_uri: currentProductGroup.image_uri || '',
        category_id: currentProductGroup.category_id,
        variant_options: variantOptions,
      });
    }
  }, [mode, currentProductGroup, reset]);

  const onSubmit = async (data: ProductGroupFormData) => {
    // Convert variant_options array back to object format
    const variantOptionsObject = data.variant_options?.reduce((acc, option) => {
      if (option.key && option.values.length > 0) {
        acc[option.key] = option.values;
      }
      return acc;
    }, {} as Record<string, string[]>);

    const payload = {
      ...data,
      image_uri: data.image_uri?.trim() === '' ? undefined : data.image_uri,
      variant_options: Object.keys(variantOptionsObject || {}).length > 0 ? variantOptionsObject : undefined,
    };

    setIsSubmitting(true);
    try {
      if (mode === 'create') {
        await createProductGroup(payload as CreateProductGroupRequest);
        toast.success('Success', 'Product group created successfully');
      } else if (mode === 'edit' && productGroupId) {
        await updateProductGroup(productGroupId, payload as UpdateProductGroupRequest);
        toast.success('Success', 'Product group updated successfully');
      }
      navigate('/product-groups');
    } catch (err) {
      toast.error('Error', 'Failed to save product group');
    } finally {
      setIsSubmitting(false);
    }
  };

  const addVariantOption = () => {
    append({ key: '', values: [''] });
  };

  const addVariantValue = (optionIndex: number) => {
    const currentOption = watchedVariantOptions?.[optionIndex];
    if (currentOption) {
      setValue(`variant_options.${optionIndex}.values`, [...currentOption.values, '']);
    }
  };

  const removeVariantValue = (optionIndex: number, valueIndex: number) => {
    const currentOption = watchedVariantOptions?.[optionIndex];
    if (currentOption && currentOption.values.length > 1) {
      const newValues = currentOption.values.filter((_, index) => index !== valueIndex);
      setValue(`variant_options.${optionIndex}.values`, newValues);
    }
  };

  if (mode === 'edit' && isLoading) {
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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/product-groups')}>
          <IconArrowLeft className="mr-2 h-4 w-4" />
          Back
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {mode === 'create' ? 'New Product Group' : 'Edit Product Group'}
          </h1>
          <p className="text-muted-foreground">
            {mode === 'create'
              ? 'Create a new product group with variants'
              : 'Update product group information and variants'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  {...register('name')}
                  placeholder="Enter product group name"
                />
                {errors.name && (
                  <p className="text-sm text-destructive">{errors.name.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="category_id">Category ID *</Label>
                <Input
                  id="category_id"
                  {...register('category_id')}
                  placeholder="Enter category ID"
                />
                {errors.category_id && (
                  <p className="text-sm text-destructive">{errors.category_id.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                {...register('description')}
                placeholder="Enter product group description"
                rows={3}
              />
              {errors.description && (
                <p className="text-sm text-destructive">{errors.description.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="image_uri">Image URL</Label>
              <Input
                id="image_uri"
                {...register('image_uri')}
                placeholder="https://example.com/image.jpg"
              />
              {errors.image_uri && (
                <p className="text-sm text-destructive">{errors.image_uri.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Variant Options */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Variant Options</CardTitle>
              <Button type="button" variant="outline" size="sm" onClick={addVariantOption}>
                <IconPlus className="mr-2 h-4 w-4" />
                Add Variant
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No variant options defined. Click "Add Variant" to create variants like color, size, etc.
              </div>
            ) : (
              fields.map((field, optionIndex) => (
                <div key={field.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 space-y-2">
                      <Label htmlFor={`variant_options.${optionIndex}.key`}>Variant Name</Label>
                      <Input
                        {...register(`variant_options.${optionIndex}.key`)}
                        placeholder="e.g., Color, Size, Material"
                      />
                      {errors.variant_options?.[optionIndex]?.key && (
                        <p className="text-sm text-destructive">
                          {errors.variant_options[optionIndex]?.key?.message}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => remove(optionIndex)}
                      className="ml-4 text-destructive hover:text-destructive"
                    >
                      <IconTrash className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Values</Label>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addVariantValue(optionIndex)}
                      >
                        <IconPlus className="mr-2 h-4 w-4" />
                        Add Value
                      </Button>
                    </div>
                    <div className="space-y-2">
                      {watchedVariantOptions?.[optionIndex]?.values.map((_, valueIndex) => (
                        <div key={valueIndex} className="flex items-center space-x-2">
                          <Input
                            {...register(`variant_options.${optionIndex}.values.${valueIndex}`)}
                            placeholder="e.g., Red, Blue, Large, Small"
                          />
                          {watchedVariantOptions[optionIndex].values.length > 1 && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => removeVariantValue(optionIndex, valueIndex)}
                              className="text-destructive hover:text-destructive"
                            >
                              <IconTrash className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                    {errors.variant_options?.[optionIndex]?.values && (
                      <p className="text-sm text-destructive">
                        {errors.variant_options[optionIndex]?.values?.message}
                      </p>
                    )}
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <div className="flex items-center justify-end space-x-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/product-groups')}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                {mode === 'create' ? 'Creating...' : 'Updating...'}
              </>
            ) : (
              mode === 'create' ? 'Create Product Group' : 'Update Product Group'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}