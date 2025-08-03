import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
  IconArrowLeft,
  IconEdit,
  IconCheck,
  IconPrinter,
  IconDownload,
} from '@tabler/icons-react';
import {
  useInventoryAdjustmentStore,
  useAdjustmentById,
  useAdjustmentLoading,
  useAdjustmentError,
  useAdjustmentAdjusting,
} from '../stores/inventory-adjustment-store';

export default function InventoryAdjustmentDetails() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();

  const adjustment = useAdjustmentById(id || '');
  const isLoading = useAdjustmentLoading();
  const error = useAdjustmentError();
  const isAdjusting = useAdjustmentAdjusting();

  const {
    fetchAdjustmentById,
    adjustInventory,
    clearError,
  } = useInventoryAdjustmentStore();

  useEffect(() => {
    if (id) {
      fetchAdjustmentById(id);
    }
  }, [id, fetchAdjustmentById]);

  useEffect(() => {
    if (error) {
      console.error('Adjustment details error:', error);
      clearError();
    }
  }, [error, clearError]);

  const handleAdjust = async () => {
    if (!id) return;
    
    if (window.confirm('Are you sure you want to apply this adjustment? This action cannot be undone.')) {
      await adjustInventory(id);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'DRAFT':
        return <Badge variant="secondary">Draft</Badge>;
      case 'ADJUSTED':
        return <Badge variant="default">Adjusted</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'Value':
        return <Badge variant="outline">Value</Badge>;
      case 'Quantity':
        return <Badge variant="outline">Quantity</Badge>;
      default:
        return <Badge variant="outline">{type}</Badge>;
    }
  };

  const calculateTotalValue = () => {
    if (!adjustment?.adjustment_items) return 0;
    return adjustment.adjustment_items.reduce((total, item) => {
      const difference = (item.quantity_after || 0) - (item.quantity_before || 0);
      return total + (difference * (item.unit_cost || 0));
    }, 0);
  };

  const calculateTotalQuantity = () => {
    if (!adjustment?.adjustment_items) return 0;
    return adjustment.adjustment_items.reduce((total, item) => {
      return total + Math.abs((item.quantity_after || 0) - (item.quantity_before || 0));
    }, 0);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading adjustment details...</div>
      </div>
    );
  }

  if (!adjustment) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">Adjustment not found.</p>
          <Button onClick={() => navigate('/inventory/adjustments')}>
            <IconArrowLeft className="mr-2 h-4 w-4" />
            Back to Adjustments
          </Button>
        </div>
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
              Inventory Adjustment Details
            </h1>
            <p className="text-muted-foreground">
              View and manage adjustment #{adjustment.reference_number}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" onClick={() => window.print()}>
            <IconPrinter className="mr-2 h-4 w-4" />
            Print
          </Button>
          <Button variant="outline">
            <IconDownload className="mr-2 h-4 w-4" />
            Export
          </Button>
          {adjustment.status === 'DRAFT' && (
            <>
              <Button 
                variant="outline"
                onClick={() => navigate(`/inventory/adjustments/${adjustment.id}/edit`)}
              >
                <IconEdit className="mr-2 h-4 w-4" />
                Edit
              </Button>
              <Button 
                onClick={handleAdjust}
                disabled={isAdjusting}
                className="bg-green-600 hover:bg-green-700"
              >
                <IconCheck className="mr-2 h-4 w-4" />
                Apply Adjustment
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Adjustment Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Date</label>
                  <p className="text-sm">
                    {new Date(adjustment.date).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Reference Number</label>
                  <p className="text-sm font-mono">{adjustment.reference_number}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Type</label>
                  <div>{getTypeBadge(adjustment.type)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <div>{getStatusBadge(adjustment.status)}</div>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Reason</label>
                  <p className="text-sm">{adjustment.reason}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Created By</label>
                  <p className="text-sm">{adjustment.created_by}</p>
                </div>
                {adjustment.description && (
                  <div className="col-span-2">
                    <label className="text-sm font-medium text-muted-foreground">Description</label>
                    <p className="text-sm">{adjustment.description}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Adjustment Items</CardTitle>
            </CardHeader>
            <CardContent>
              {adjustment.adjustment_items && adjustment.adjustment_items.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Before</TableHead>
                      <TableHead>After</TableHead>
                      <TableHead>Difference</TableHead>
                      <TableHead>Unit Cost</TableHead>
                      <TableHead>Value Impact</TableHead>
                      <TableHead>Reason</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {adjustment.adjustment_items.map((item, index) => {
                      const difference = (item.quantity_after || 0) - (item.quantity_before || 0);
                      const valueImpact = difference * (item.unit_cost || 0);
                      
                      return (
                        <TableRow key={index}>
                          <TableCell>
                            <div>
                              <div className="font-medium">
                                {item.inventory?.product?.name || 'Unknown Product'}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                SKU: {item.inventory?.product?.sku || 'N/A'}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            {item.inventory?.location?.name || 'Unknown Location'}
                          </TableCell>
                          <TableCell>{item.quantity_before?.toFixed(2) || '0.00'}</TableCell>
                          <TableCell>{item.quantity_after?.toFixed(2) || '0.00'}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={difference > 0 ? "default" : difference < 0 ? "destructive" : "secondary"}
                            >
                              {difference > 0 ? '+' : ''}{difference.toFixed(2)}
                            </Badge>
                          </TableCell>
                          <TableCell>${item.unit_cost?.toFixed(2) || '0.00'}</TableCell>
                          <TableCell>
                            <span className={valueImpact >= 0 ? 'text-green-600' : 'text-red-600'}>
                              {valueImpact >= 0 ? '+' : ''}${valueImpact.toFixed(2)}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-muted-foreground">
                              {item.reason || '-'}
                            </span>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No adjustment items found.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Items</span>
                <span className="text-sm">
                  {adjustment.adjustment_items?.length || 0}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Quantity Change</span>
                <span className="text-sm">
                  {calculateTotalQuantity().toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Total Value Impact</span>
                <span className={`text-sm font-medium ${
                  calculateTotalValue() >= 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {calculateTotalValue() >= 0 ? '+' : ''}${calculateTotalValue().toFixed(2)}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Timestamps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Created</label>
                <p className="text-sm">
                  {new Date(adjustment.created_at).toLocaleString()}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Last Updated</label>
                <p className="text-sm">
                  {new Date(adjustment.updated_at).toLocaleString()}
                </p>
              </div>
              {adjustment.adjusted_at && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Adjusted</label>
                  <p className="text-sm">
                    {new Date(adjustment.adjusted_at).toLocaleString()}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {adjustment.status === 'DRAFT' && (
            <Card className="border-yellow-200 bg-yellow-50">
              <CardHeader>
                <CardTitle className="text-yellow-800">Pending Adjustment</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-yellow-700 mb-4">
                  This adjustment is still in draft status. Apply it to update the inventory levels.
                </p>
                <Button 
                  onClick={handleAdjust}
                  disabled={isAdjusting}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <IconCheck className="mr-2 h-4 w-4" />
                  Apply Adjustment
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}