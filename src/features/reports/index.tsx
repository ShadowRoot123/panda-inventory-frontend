import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { getUserInfo } from '@/lib/auth';

type ReportType = 'sales' | 'users' | 'inventory' | 'financial';

export default function Reports() {
  const navigate = useNavigate();
  const userInfo = getUserInfo();
  const [selectedReport, setSelectedReport] = useState<ReportType | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerateReport = (reportType: ReportType) => {
    setSelectedReport(reportType);
    setLoading(true);
    
    // Simulate API call to generate report
    setTimeout(() => {
      setLoading(false);
    }, 1500);
  };

  return (
    <div className="container mx-auto py-10">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Reports</h1>
        <Button variant="outline" onClick={() => navigate('/dashboard')}>Back to Dashboard</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className={selectedReport === 'sales' ? 'ring-2 ring-primary' : ''}>
          <CardHeader>
            <CardTitle>Sales Report</CardTitle>
            <CardDescription>Sales performance analysis</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">View detailed sales metrics, trends, and performance indicators.</p>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={() => handleGenerateReport('sales')} 
              disabled={loading && selectedReport === 'sales'}
            >
              {loading && selectedReport === 'sales' ? 'Generating...' : 'Generate Report'}
            </Button>
          </CardFooter>
        </Card>

        <Card className={selectedReport === 'users' ? 'ring-2 ring-primary' : ''}>
          <CardHeader>
            <CardTitle>User Activity</CardTitle>
            <CardDescription>User engagement metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Analyze user behavior, login patterns, and feature usage.</p>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={() => handleGenerateReport('users')} 
              disabled={loading && selectedReport === 'users'}
            >
              {loading && selectedReport === 'users' ? 'Generating...' : 'Generate Report'}
            </Button>
          </CardFooter>
        </Card>

        <Card className={selectedReport === 'inventory' ? 'ring-2 ring-primary' : ''}>
          <CardHeader>
            <CardTitle>Inventory Status</CardTitle>
            <CardDescription>Stock levels and movements</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Track inventory levels, restocking needs, and product movement.</p>
          </CardContent>
          <CardFooter>
            <Button 
              onClick={() => handleGenerateReport('inventory')} 
              disabled={loading && selectedReport === 'inventory'}
            >
              {loading && selectedReport === 'inventory' ? 'Generating...' : 'Generate Report'}
            </Button>
          </CardFooter>
        </Card>

        {userInfo?.role === 'admin' && (
          <Card className={selectedReport === 'financial' ? 'ring-2 ring-primary' : ''}>
            <CardHeader>
              <CardTitle>Financial Report</CardTitle>
              <CardDescription>Revenue and expenses</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">Comprehensive financial analysis including revenue, expenses, and profitability.</p>
            </CardContent>
            <CardFooter>
              <Button 
                onClick={() => handleGenerateReport('financial')} 
                disabled={loading && selectedReport === 'financial'}
              >
                {loading && selectedReport === 'financial' ? 'Generating...' : 'Generate Report'}
              </Button>
            </CardFooter>
          </Card>
        )}
      </div>

      {selectedReport && (
        <Card>
          <CardHeader>
            <CardTitle>
              {selectedReport === 'sales' && 'Sales Report'}
              {selectedReport === 'users' && 'User Activity Report'}
              {selectedReport === 'inventory' && 'Inventory Status Report'}
              {selectedReport === 'financial' && 'Financial Report'}
            </CardTitle>
            <CardDescription>Generated on {new Date().toLocaleString()}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="p-4 border rounded-md bg-muted/50">
              <p className="mb-4">This is a placeholder for the actual report data that would be fetched from your Rails API.</p>
              
              {selectedReport === 'sales' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Sales Summary</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">$24,780</div>
                      <div className="text-sm text-muted-foreground">Total Sales</div>
                    </div>
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">342</div>
                      <div className="text-sm text-muted-foreground">Orders</div>
                    </div>
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">$72.46</div>
                      <div className="text-sm text-muted-foreground">Avg. Order Value</div>
                    </div>
                  </div>
                </div>
              )}
              
              {selectedReport === 'users' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">User Activity</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">1,247</div>
                      <div className="text-sm text-muted-foreground">Active Users</div>
                    </div>
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">85</div>
                      <div className="text-sm text-muted-foreground">New Signups</div>
                    </div>
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">24.3%</div>
                      <div className="text-sm text-muted-foreground">Engagement Rate</div>
                    </div>
                  </div>
                </div>
              )}
              
              {selectedReport === 'inventory' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Inventory Status</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">1,876</div>
                      <div className="text-sm text-muted-foreground">Total Items</div>
                    </div>
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">42</div>
                      <div className="text-sm text-muted-foreground">Low Stock Items</div>
                    </div>
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">18</div>
                      <div className="text-sm text-muted-foreground">Out of Stock</div>
                    </div>
                  </div>
                </div>
              )}
              
              {selectedReport === 'financial' && (
                <div className="space-y-4">
                  <h3 className="text-lg font-medium">Financial Summary</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">$124,580</div>
                      <div className="text-sm text-muted-foreground">Revenue</div>
                    </div>
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">$78,350</div>
                      <div className="text-sm text-muted-foreground">Expenses</div>
                    </div>
                    <div className="p-3 bg-background rounded-md border">
                      <div className="text-2xl font-bold">$46,230</div>
                      <div className="text-sm text-muted-foreground">Profit</div>
                    </div>
                  </div>
                </div>
              )}
              
              <p className="mt-4 text-sm text-muted-foreground">In a real implementation, this data would be fetched from your Rails API endpoints with proper authentication.</p>
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            <Button variant="outline" onClick={() => setSelectedReport(null)}>Close Report</Button>
            <Button variant="outline">Export as PDF</Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}