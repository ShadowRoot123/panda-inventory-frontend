import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  IconSearch,
  IconPlus,
  IconMinus,
  IconTrash,
  IconCreditCard,
  IconCash,
  IconShoppingCart,
  IconX,
} from '@tabler/icons-react';
import { useOrderStore } from '../stores/order-store';
import { useProductStore } from '@/features/products/stores/product-store';
import { formatCurrency } from '@/lib/utils';
import { toast } from 'sonner';

export function POSInterface() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'CARD'>('CASH');
  const [customerInfo, setCustomerInfo] = useState({ name: '', phone: '' });
  const [showCustomerForm, setShowCustomerForm] = useState(false);

  // Order store
  const {
    cartItems,
    addToCart,
    removeFromCart,
    updateCartItem,
    clearCart,
    calculateCartTotal,
    createPOSOrder,
    completePOSOrder,
    isCreating,
    error,
    clearError,
  } = useOrderStore();

  // Product store
  const {
    products,
    fetchProducts,
    isLoading: productsLoading,
  } = useProductStore();

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      clearError();
    }
  }, [error, clearError]);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.sku?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.product_group_id?.toString() === selectedCategory;
    return matchesSearch && matchesCategory && product.quantity_in_stock > 0;
  });

  const handleAddToCart = (product: any) => {
    addToCart(product, 1, product.price);
    toast.success(`${product.name} added to cart`);
  };

  const handleUpdateQuantity = (productId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      updateCartItem(productId, newQuantity);
    }
  };

  const handleRemoveFromCart = (productId: number) => {
    removeFromCart(productId);
    toast.success('Item removed from cart');
  };

  const handleProcessOrder = async () => {
    if (cartItems.length === 0) {
      toast.error('Cart is empty');
      return;
    }

    try {
      const order = await createPOSOrder(customerInfo.name ? customerInfo : undefined);
      if (order) {
        // Complete the order immediately for POS
        await completePOSOrder(order.id.toString(), paymentMethod === 'CASH' ? 'PAID' : 'PAID');
        toast.success('Order processed successfully!');
        setCustomerInfo({ name: '', phone: '' });
        setShowCustomerForm(false);
      }
    } catch (error) {
      toast.error('Failed to process order');
    }
  };

  const cartTotal = calculateCartTotal();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Products Section */}
      <div className="lg:col-span-2 space-y-4">
        {/* Search and Filters */}
        <Card>
          <CardContent className="p-4">
            <div className="flex gap-4">
              <div className="relative flex-1">
                <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Products Grid */}
        <Card>
          <CardHeader>
            <CardTitle>Products</CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              {productsLoading ? (
                <div className="text-center py-8">Loading products...</div>
              ) : (
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                  {filteredProducts.map((product) => (
                    <Card
                      key={product.id}
                      className="cursor-pointer hover:shadow-md transition-shadow"
                      onClick={() => handleAddToCart(product)}
                    >
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <h3 className="font-medium text-sm line-clamp-2">{product.name}</h3>
                          <p className="text-xs text-gray-500">{product.sku}</p>
                          <div className="flex justify-between items-center">
                            <span className="font-bold text-lg">{formatCurrency(product.price)}</span>
                            <Badge variant="secondary" className="text-xs">
                              
                            </Badge>
                          </div>
                          <Button size="sm" className="w-full">
                            <IconPlus className="h-4 w-4 mr-1" />
                            Add
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      {/* Cart Section */}
      <div className="space-y-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <IconShoppingCart className="h-5 w-5" />
              Cart ({cartItems.length})
            </CardTitle>
            {cartItems.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={clearCart}
              >
                <IconTrash className="h-4 w-4" />
              </Button>
            )}
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[300px]">
              {cartItems.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  Cart is empty
                </div>
              ) : (
                <div className="space-y-3">
                  {cartItems.map((item) => (
                    <div key={item.product_id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium text-sm">{item.product?.name}</h4>
                        <p className="text-xs text-gray-500">{formatCurrency(item.price_at_sale)} each</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateQuantity(item.product_id, item.quantity - 1)}
                        >
                          <IconMinus className="h-3 w-3" />
                        </Button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleUpdateQuantity(item.product_id, item.quantity + 1)}
                        >
                          <IconPlus className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRemoveFromCart(item.product_id)}
                        >
                          <IconX className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Customer Info */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Customer Information (Optional)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {!showCustomerForm ? (
              <Button
                variant="outline"
                onClick={() => setShowCustomerForm(true)}
                className="w-full"
              >
                Add Customer Info
              </Button>
            ) : (
              <div className="space-y-3">
                <Input
                  placeholder="Customer name"
                  value={customerInfo.name}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, name: e.target.value }))}
                />
                <Input
                  placeholder="Phone number"
                  value={customerInfo.phone}
                  onChange={(e) => setCustomerInfo(prev => ({ ...prev, phone: e.target.value }))}
                />
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowCustomerForm(false);
                    setCustomerInfo({ name: '', phone: '' });
                  }}
                >
                  Cancel
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Method */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Payment Method</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant={paymentMethod === 'CASH' ? 'default' : 'outline'}
                onClick={() => setPaymentMethod('CASH')}
                className="flex items-center gap-2"
              >
                <IconCash className="h-4 w-4" />
                Cash
              </Button>
              <Button
                variant={paymentMethod === 'CARD' ? 'default' : 'outline'}
                onClick={() => setPaymentMethod('CARD')}
                className="flex items-center gap-2"
              >
                <IconCreditCard className="h-4 w-4" />
                Card
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Total and Checkout */}
        <Card>
          <CardContent className="p-4">
            <div className="space-y-4">
              <Separator />
              <div className="flex justify-between items-center text-lg font-bold">
                <span>Total:</span>
                <span>{formatCurrency(cartTotal)}</span>
              </div>
              <Button
                className="w-full"
                size="lg"
                onClick={handleProcessOrder}
                disabled={cartItems.length === 0 || isCreating}
              >
                {isCreating ? 'Processing...' : 'Process Order'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}