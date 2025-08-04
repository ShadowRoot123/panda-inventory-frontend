import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  IconArrowLeft,
  IconPlus,
  IconTrash,
  IconSearch,
} from '@tabler/icons-react';
import { useOrderStore } from '../stores/order-store';
import { useProductStore } from '@/features/products/stores/product-store';
import { ORDER_STATUSES, PAYMENT_STATUSES, ORDER_TYPES } from '@/types/order';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

const orderFormSchema = z.object({
  order_type: z.string().min(1, 'Order type is required'),
  order_date: z.string().min(1, 'Order date is required'),
  order_status: z.string().min(1, 'Order status is required'),
  payment_status: z.string().min(1, 'Payment status is required'),
  customer_id: z.string().optional(),
  discount: z.number().min(0, 'Discount must be positive').default(0),
  notes: z.string().optional(),
  order_items: z.array(z.object({
    product_id: z.number().min(1, 'Product is required'),
    quantity: z.number().min(1, 'Quantity must be at least 1'),
    price_at_sale: z.number().min(0, 'Price must be positive'),
    cost_price_at_sale: z.number().min(0, 'Cost price must be positive').default(0),
    discount: z.number().min(0, 'Discount must be positive').default(0),
  })).min(1, 'At least one item is required'),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

export function OrderForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const isEditing = Boolean(id && id !== 'new');
  
  const [productSearch, setProductSearch] = useState('');
  const [showProductSearch, setShowProductSearch] = useState(false);

  const {
    currentOrder,
    isLoading,
    isCreating,
    isUpdating,
    error,
    fetchOrder,
    createOrder,
    updateOrder,
    clearError,
  } = useOrderStore();

  const {
    products,
    fetchProducts,
  } = useProductStore();

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      order_type: 'ONLINE',
      order_date: new Date().toISOString().split('T')[0],
      order_status: 'DRAFT',
      payment_status: 'PENDING',
      customer_id: '',
      discount: 0,
      notes: '',
      order_items: [{
        product_id: 0,
        quantity: 1,
        price_at_sale: 0,
        cost_price_at_sale: 0,
        discount: 0,
      }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'order_items',
  });

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (isEditing && id) {
      fetchOrder(id);
    }
  }, [isEditing, id, fetchOrder]);

  useEffect(() => {
    if (currentOrder && isEditing) {
      form.reset({
        order_type: currentOrder.order_type,
        order_date: currentOrder.order_date.split('T')[0],
        order_status: currentOrder.order_status,
        payment_status: currentOrder.payment_status,
        customer_id: currentOrder.customer_id?.toString() || '',
        discount: currentOrder.discount || 0,
        notes: currentOrder.notes || '',
        order_items: currentOrder.order_items?.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          price_at_sale: item.price_at_sale,
          cost_price_at_sale: item.cost_price_at_sale,
          discount: item.discount,
        })) || [],
      });
    }
  }, [currentOrder, isEditing, form]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      clearError();
    }
  }, [error, clearError]);

  const onSubmit = async (data: OrderFormData) => {
    try {
      const orderData = {
        ...data,
        customer_id: data.customer_id ? parseInt(data.customer_id) : undefined,
        total_amount: calculateTotal(data.order_items, data.discount),
      };

      if (isEditing && id) {
        const updatedOrder = await updateOrder(id, orderData);
        if (updatedOrder) {
          toast.success('Order updated successfully');
          navigate(`/pos/orders/${id}`);
        }
      } else {
        const newOrder = await createOrder(orderData);
        if (newOrder) {
          toast.success('Order created successfully');
          navigate(`/pos/orders/${newOrder.id}`);
        }
      }
    } catch (error) {
      toast.error('Failed to save order');
    }
  };

  const calculateTotal = (items: OrderFormData['order_items'], discount: number = 0) => {
    const subtotal = items.reduce((sum, item) => {
      const lineTotal = (item.quantity * item.price_at_sale) - item.discount;
      return sum + lineTotal;
    }, 0);
    return subtotal - discount;
  };

  const addOrderItem = () => {
    append({
      product_id: 0,
      quantity: 1,
      price_at_sale: 0,
      cost_price_at_sale: 0,
      discount: 0,
    });
  };

  const selectProduct = (productId: number, index: number) => {
    const product = products.find(p => p.id === productId);
    if (product) {
      form.setValue(`order_items.${index}.product_id`, product.id);
      form.setValue(`order_items.${index}.price_at_sale`, product.price);
      form.setValue(`order_items.${index}.cost_price_at_sale`, product.cost_price || 0);
      setShowProductSearch(false);
      setProductSearch('');
    }
  };

  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(productSearch.toLowerCase()) ||
    product.sku?.toLowerCase().includes(productSearch.toLowerCase())
  );

  const watchedItems = form.watch('order_items');
  const watchedDiscount = form.watch('discount');
  const total = calculateTotal(watchedItems, watchedDiscount);

  if (isLoading && isEditing) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8">Loading order...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" onClick={() => navigate('/pos/orders')}>
          <IconArrowLeft className="h-4 w-4 mr-2" />
          Back to Orders
        </Button>
        <div>
          <h2 className="text-2xl font-bold">
            {isEditing ? `Edit Order #${id}` : 'Create New Order'}
          </h2>
          <p className="text-gray-600">
            {isEditing ? 'Update order details' : 'Fill in the order information'}
          </p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Order Details */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Order Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="order_type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Order Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select order type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {ORDER_TYPES.map(type => (
                                <SelectItem key={type} value={type}>{type}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="order_date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Order Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="order_status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Order Status</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {ORDER_STATUSES.map(status => (
                                <SelectItem key={status} value={status}>{status}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="payment_status"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Payment Status</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select payment status" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {PAYMENT_STATUSES.map(status => (
                                <SelectItem key={status} value={status}>{status}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="customer_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Customer ID (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter customer ID" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="discount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Order Discount</FormLabel>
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
                  </div>
                  <FormField
                    control={form.control}
                    name="notes"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Notes</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Order notes..." {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              {/* Order Items */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle>Order Items</CardTitle>
                  <Button type="button" onClick={addOrderItem}>
                    <IconPlus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Product</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Price</TableHead>
                        <TableHead>Discount</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {fields.map((field, index) => {
                        const item = watchedItems[index];
                        const lineTotal = (item.quantity * item.price_at_sale) - item.discount;
                        const selectedProduct = products.find(p => p.id === item.product_id);
                        
                        return (
                          <TableRow key={field.id}>
                            <TableCell>
                              <div className="space-y-2">
                                <FormField
                                  control={form.control}
                                  name={`order_items.${index}.product_id`}
                                  render={({ field }) => (
                                    <FormItem>
                                      <Select
                                        onValueChange={(value) => selectProduct(parseInt(value), index)}
                                        value={field.value?.toString()}
                                      >
                                        <FormControl>
                                          <SelectTrigger>
                                            <SelectValue placeholder="Select product" />
                                          </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                          {products.map(product => (
                                            <SelectItem key={product.id} value={product.id.toString()}>
                                              {product.name} - {product.sku}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                {selectedProduct && (
                                  <p className="text-xs text-gray-500">
                                    Stock: {selectedProduct.quantity_in_stock}
                                  </p>
                                )}
                              </div>
                            </TableCell>
                            <TableCell>
                              <FormField
                                control={form.control}
                                name={`order_items.${index}.quantity`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        min="1"
                                        {...field}
                                        onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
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
                                name={`order_items.${index}.price_at_sale`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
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
                                name={`order_items.${index}.discount`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        step="0.01"
                                        min="0"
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
                              <span className="font-medium">{formatCurrency(lineTotal)}</span>
                            </TableCell>
                            <TableCell>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => remove(index)}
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
            </div>

            {/* Order Summary */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Subtotal:</span>
                      <span>{formatCurrency(calculateTotal(watchedItems, 0))}</span>
                    </div>
                    {watchedDiscount > 0 && (
                      <div className="flex justify-between text-red-600">
                        <span>Discount:</span>
                        <span>-{formatCurrency(watchedDiscount)}</span>
                      </div>
                    )}
                    <div className="border-t pt-2">
                      <div className="flex justify-between font-bold text-lg">
                        <span>Total:</span>
                        <span>{formatCurrency(total)}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="space-y-3">
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isCreating || isUpdating}
                >
                  {isCreating || isUpdating
                    ? (isEditing ? 'Updating...' : 'Creating...')
                    : (isEditing ? 'Update Order' : 'Create Order')
                  }
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate('/pos/orders')}
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}