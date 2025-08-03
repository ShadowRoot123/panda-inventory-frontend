import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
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
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  IconPlus,
  IconTrash,
  IconArrowLeft,
  IconDeviceFloppy,
  IconCheck,
  IconFileText,
} from '@tabler/icons-react';
import {
  useInventoryAdjustmentStore,
  useAdjustmentById,
  useDraftById,
  useAdjustmentLoading,
  useAdjustmentError,
  useAdjustmentAdjusting,
  useDraftSaving,
} from '../stores/inventory-adjustment-store';
import { useInventoryStore, useInventories } from '../stores/inventory-store';
import type { CreateInventoryAdjustmentRequest, InventoryAdjustmentItem } from '@/types/inventory';

const adjustmentItemSchema = z.object({
  inventory_id: z.string().min(1, 'Inventory is required'),
  quantity_before: z.number().min(0, 'Quantity before must be non-negative'),
  quantity_after: z.number().min(0, 'Quantity after must be non-negative'),
  unit_cost: z.number().min(0, 'Unit cost must be non-negative'),
  reason: z.string().optional(),
});

const adjustmentFormSchema = z.object({
  date: z.string().min(1, 'Date is required'),
  reference_number: z.string().min(1, 'Reference number is required'),
  reason: z.string().min(1, 'Reason is required'),
  description: z.string().optional(),
  type: z.enum(['Value', 'Quantity'], {
    required_error: 'Type is required',
  }),
  adjustment_items: z.array(adjustmentItemSchema).min(1, 'At least one item is required'),
});

type AdjustmentFormData = z.infer<typeof adjustmentFormSchema>;

interface InventoryAdjustmentFormProps {
  mode: 'create' | 'edit';
}

export default function InventoryAdjustmentForm({ mode }: InventoryAdjustmentFormProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDraftMode, setIsDraftMode] = useState(false);

  const adjustment = useAdjustmentById(id || '');
  const draft = useDraftById(id || '');
  const currentItem = adjustment || draft;
  const isLoading = useAdjustmentLoading();
  const error = useAdjustmentError();
  const isAdjusting = useAdjustmentAdjusting();
  const isSavingDraft = useDraftSaving();
  const inventories = useInventories();

  const {
    fetchAdjustmentById,
    createAdjustment,
    createDraft,
    updateAdjustment,
    updateDraft,
    adjustInventory,
    clearError,
  } = useInventoryAdjustmentStore();

  const { fetchInventories } = useInventoryStore();

  const form = useForm<AdjustmentFormData>({
    resolver: zodResolver(adjustmentFormSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      reference_number: '',
      reason: '',
      description: '',
      type: 'Quantity',
      adjustment_items: [{
        inventory_id: '',
        quantity_before: 0,
        quantity_after: 0,
        unit_cost: 0,
        reason: '',
      }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'adjustment_items',
  });

  useEffect(() => {
    fetchInventories();
    if (mode === 'edit' && id) {
      fetchAdjustmentById(id);
    }
  }, [mode, id, fetchInventories, fetchAdjustmentById]);

  useEffect(() => {
    if (mode === 'edit' && id && currentItem) {
      form.reset({
        date: currentItem.date.split('T')[0],
        reference_number: currentItem.reference_number,
        reason: currentItem.reason,
        description: currentItem.description || '',
        type: currentItem.type as 'Value' | 'Quantity',
        adjustment_items: currentItem.adjustment_items || [{
          inventory_id: '',
          quantity_before: 0,
          quantity_after: 0,
          unit_cost: 0,
          reason: '',
        }],
      });
      setIsDraftMode(currentItem.status === 'DRAFT');
    }
  }, [mode, currentItem, form]);

  useEffect(() => {
    if (error) {
      console.error('Adjustment form error:', error);
      clearError();
    }
  }, [error, clearError]);

  const onSubmit = async (data: AdjustmentFormData, saveAsDraft = false) => {
    setIsSubmitting(true);
    try {
      const adjustmentData: CreateInventoryAdjustmentRequest = {
        ...data,
        date: new Date(data.date).toISOString(),
        status: saveAsDraft ? 'DRAFT' : 'ADJUSTED',
      };

      if (mode === 'create') {
        if (saveAsDraft) {
          await createDraft(adjustmentData);
          navigate('/inventory/adjustments/drafts');
        } else {
          await createAdjustment(adjustmentData);
          navigate('/inventory/adjustments');
        }
      } else if (mode === 'edit' && id) {
        if (isDraftMode && saveAsDraft) {
          await updateDraft(id, adjustmentData);
          navigate('/inventory/adjustments/drafts');
        } else if (isDraftMode && !saveAsDraft) {
          await updateAdjustment(id, { ...adjustmentData, status: 'ADJUSTED' });
          navigate('/inventory/adjustments');
        } else {
          await updateAdjustment(id, adjustmentData);
          navigate('/inventory/adjustments');
        }
      }
    } catch (error) {
      console.error('Failed to save adjustment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAsDraft = () => {
    form.handleSubmit((data) => onSubmit(data, true))();
  };

  const handleAdjust = async () => {
    if (!id) return;
    
    if (window.confirm('Are you sure you want to apply this adjustment? This action cannot be undone.')) {
      await adjustInventory(id);
      navigate('/inventory/adjustments');
    }
  };

  const addItem = () => {
    append({
      inventory_id: '',
      quantity_before: 0,
      quantity_after: 0,
      unit_cost: 0,
      reason: '',
    });
  };

  const removeItem = (index: number) => {
    if (fields.length > 1) {
      remove(index);
    }
  };

  const getInventoryOptions = () => {
    return inventories.map(inventory => ({
      value: inventory.id,
      label: `${inventory.product?.name || 'Unknown'} - ${inventory.location?.name || 'Unknown'} (${inventory.quantity} available)`,
      inventory,
    }));
  };

  const handleInventorySelect = (inventoryId: string, index: number) => {
    const selectedInventory = inventories.find(inv => inv.id === inventoryId);
    if (selectedInventory) {
      form.setValue(`adjustment_items.${index}.inventory_id`, inventoryId);
      form.setValue(`adjustment_items.${index}.quantity_before`, selectedInventory.quantity);
      form.setValue(`adjustment_items.${index}.unit_cost`, selectedInventory.unit_cost || 0);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/inventory/adjustments')}>
            <IconArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {mode === 'create' ? 'New Inventory Adjustment' : 'Edit Inventory Adjustment'}
            </h1>
            <p className="text-muted-foreground">
              {mode === 'create' 
                ? 'Create a new inventory adjustment to correct stock levels'
                : 'Modify the inventory adjustment details'
              }
            </p>
          </div>
        </div>
        {mode === 'edit' && adjustment?.status === 'DRAFT' && (
          <Button 
            onClick={handleAdjust}
            disabled={isAdjusting}
            className="bg-green-600 hover:bg-green-700"
          >
            <IconCheck className="mr-2 h-4 w-4" />
            Apply Adjustment
          </Button>
        )}
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Adjustment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="reference_number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Reference Number</FormLabel>
                      <FormControl>
                        <Input placeholder="ADJ-001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Quantity">Quantity</SelectItem>
                          <SelectItem value="Value">Value</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason</FormLabel>
                    <FormControl>
                      <Input placeholder="Stock count correction" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Additional details about the adjustment..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Adjustment Items</CardTitle>
                <Button type="button" variant="outline" onClick={addItem}>
                  <IconPlus className="mr-2 h-4 w-4" />
                  Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Inventory</TableHead>
                    <TableHead>Before</TableHead>
                    <TableHead>After</TableHead>
                    <TableHead>Difference</TableHead>
                    <TableHead>Unit Cost</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {fields.map((field, index) => {
                    const quantityBefore = form.watch(`adjustment_items.${index}.quantity_before`) || 0;
                    const quantityAfter = form.watch(`adjustment_items.${index}.quantity_after`) || 0;
                    const difference = quantityAfter - quantityBefore;
                    
                    return (
                      <TableRow key={field.id}>
                        <TableCell>
                          <FormField
                            control={form.control}
                            name={`adjustment_items.${index}.inventory_id`}
                            render={({ field }) => (
                              <FormItem>
                                <Select 
                                  onValueChange={(value) => {
                                    field.onChange(value);
                                    handleInventorySelect(value, index);
                                  }}
                                  defaultValue={field.value}
                                >
                                  <FormControl>
                                    <SelectTrigger className="w-64">
                                      <SelectValue placeholder="Select inventory" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {getInventoryOptions().map((option) => (
                                      <SelectItem key={option.value} value={option.value}>
                                        {option.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </TableCell>
                        <TableCell>
                          <FormField
                            control={form.control}
                            name={`adjustment_items.${index}.quantity_before`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Input 
                                    type="number" 
                                    step="0.01"
                                    className="w-24"
                                    {...field}
                                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </TableCell>
                        <TableCell>
                          <FormField
                            control={form.control}
                            name={`adjustment_items.${index}.quantity_after`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Input 
                                    type="number" 
                                    step="0.01"
                                    className="w-24"
                                    {...field}
                                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={difference > 0 ? "default" : difference < 0 ? "destructive" : "secondary"}
                          >
                            {difference > 0 ? '+' : ''}{difference.toFixed(2)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <FormField
                            control={form.control}
                            name={`adjustment_items.${index}.unit_cost`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Input 
                                    type="number" 
                                    step="0.01"
                                    className="w-24"
                                    {...field}
                                    onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </TableCell>
                        <TableCell>
                          <FormField
                            control={form.control}
                            name={`adjustment_items.${index}.reason`}
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Input 
                                    placeholder="Item reason"
                                    className="w-32"
                                    {...field}
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeItem(index)}
                            disabled={fields.length === 1}
                          >
                            <IconTrash className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="flex justify-between">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => navigate(isDraftMode ? '/inventory/adjustments/drafts' : '/inventory/adjustments')}
            >
              Cancel
            </Button>
            <div className="flex space-x-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={handleSaveAsDraft}
                disabled={isSubmitting || isSavingDraft}
              >
                <IconFileText className="mr-2 h-4 w-4" />
                {isSavingDraft ? 'Saving Draft...' : 'Save as Draft'}
              </Button>
              <Button type="submit" disabled={isSubmitting || isSavingDraft}>
                <IconDeviceFloppy className="mr-2 h-4 w-4" />
                {isSubmitting ? 'Saving...' : 
                  mode === 'create' ? 'Create Adjustment' : 
                  isDraftMode ? 'Convert to Adjustment' : 'Update Adjustment'
                }
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}