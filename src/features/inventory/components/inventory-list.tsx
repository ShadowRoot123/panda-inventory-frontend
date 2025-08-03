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
  IconAlertTriangle,
} from '@tabler/icons-react';
import {
  useInventoryStore,
  useInventories,
  useInventoryLoading,
  useInventoryError,
  useSelectedInventories,
} from '../stores/inventory-store';
import type { Inventory } from '@/types/inventory';

export default function InventoryList() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showLowStock, setShowLowStock] = useState(false);

  const inventories = useInventories();
  const isLoading = useInventoryLoading();
  const error = useInventoryError();
  const selectedInventories = useSelectedInventories();

  const {
    fetchInventories,
    deleteInventory,
    searchInventories,
    setSelectedInventories,
    toggleInventorySelection,
    clearInventorySelection,
    clearInventoryError,
  } = useInventoryStore();

  useEffect(() => {
    fetchInventories();
  }, [fetchInventories]);

  useEffect(() => {
    if (error) {
      console.error('Inventory error:', error);
      clearInventoryError();
    }
  }, [error, clearInventoryError]);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim()) {
      searchInventories(query);
    } else {
      fetchInventories();
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this inventory item?')) {
      await deleteInventory(id);
    }
  };

  const handleBulkDelete = async () => {
    if (selectedInventories.length === 0) return;
    
    if (window.confirm(`Are you sure you want to delete ${selectedInventories.length} inventory items?`)) {
      for (const id of selectedInventories) {
        await deleteInventory(id);
      }
      clearInventorySelection();
    }
  };

  const handleSelectAll = () => {
    if (selectedInventories.length === inventories.length) {
      clearInventorySelection();
    } else {
      setSelectedInventories(inventories.map(inv => inv.id));
    }
  };

  const filteredInventories = showLowStock 
    ? inventories.filter(inv => inv.quantity <= inv.reorder_level)
    : inventories;

  const isLowStock = (inventory: Inventory) => inventory.quantity <= inventory.reorder_level;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading inventories...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Inventory Management</h1>
          <p className="text-muted-foreground">
            Manage your product inventory and stock levels
          </p>
        </div>
        <Button onClick={() => navigate('/inventory/new')}>
          <IconPlus className="mr-2 h-4 w-4" />
          Add Inventory
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Inventory Items</CardTitle>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <IconSearch className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search inventories..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-8 w-64"
                />
              </div>
              <Button
                variant={showLowStock ? "default" : "outline"}
                onClick={() => setShowLowStock(!showLowStock)}
              >
                <IconAlertTriangle className="mr-2 h-4 w-4" />
                Low Stock
              </Button>
            </div>
          </div>
          {selectedInventories.length > 0 && (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">
                {selectedInventories.length} selected
              </span>
              <Button variant="destructive" size="sm" onClick={handleBulkDelete}>
                <IconTrash className="mr-2 h-4 w-4" />
                Delete Selected
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          {filteredInventories.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                {showLowStock ? 'No low stock items found.' : 'No inventory items found.'}
              </p>
              {!showLowStock && (
                <Button 
                  className="mt-4" 
                  onClick={() => navigate('/inventory/new')}
                >
                  <IconPlus className="mr-2 h-4 w-4" />
                  Add Your First Inventory Item
                </Button>
              )}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <Checkbox
                      checked={selectedInventories.length === inventories.length}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Reorder Level</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead className="w-12"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredInventories.map((inventory) => (
                  <TableRow key={inventory.id}>
                    <TableCell>
                      <Checkbox
                        checked={selectedInventories.includes(inventory.id)}
                        onCheckedChange={() => toggleInventorySelection(inventory.id)}
                      />
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{inventory.product.name}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-sm bg-muted px-2 py-1 rounded">
                        {inventory.product.sku}
                      </code>
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">{inventory.location.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {inventory.location.location_type}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={isLowStock(inventory) ? 'text-red-600 font-semibold' : ''}>
                        {inventory.quantity}
                      </span>
                    </TableCell>
                    <TableCell>{inventory.reorder_level}</TableCell>
                    <TableCell>
                      {isLowStock(inventory) ? (
                        <Badge variant="destructive">
                          <IconAlertTriangle className="mr-1 h-3 w-3" />
                          Low Stock
                        </Badge>
                      ) : (
                        <Badge variant="secondary">In Stock</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <span className="font-medium">
                        ${inventory.product.price.toFixed(2)}
                      </span>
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
                            onClick={() => navigate(`/inventory/${inventory.id}/edit`)}
                          >
                            <IconEdit className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(inventory.id)}
                            className="text-red-600"
                          >
                            <IconTrash className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}