import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useUser, useOrganization, useAuthStore } from '@/features/auth/stores';
import { useNavigate } from 'react-router-dom';
import { useToast } from '@/hooks/use-toast';
import { 
  BarChart3, 
  Package, 
  Users, 
  ShoppingCart, 
  TrendingUp, 
  Activity,
  Calendar,
  Bell,
  Settings,
  Plus,
  Eye,
  FileText
} from 'lucide-react';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useUser();
  const organization = useOrganization();
  const { logout } = useAuthStore();
  const { toast } = useToast();

  useEffect(() => {
    toast.success('Hi! Welcome to the dashboard!');
  }, [toast]);

  const handleLogout = () => {
    logout();
    navigate('/auth/sign-in');
  };

  const getCurrentTime = () => {
    return new Date().toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const statsData = [
    {
      title: 'Total Products',
      value: '1,234',
      change: '+12%',
      icon: Package,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Total Orders',
      value: '856',
      change: '+8%',
      icon: ShoppingCart,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Active Users',
      value: '42',
      change: '+3%',
      icon: Users,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    {
      title: 'Revenue',
      value: '$12,345',
      change: '+15%',
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ];

  const quickActions = [
    {
      title: 'Add Product',
      description: 'Create a new product',
      icon: Plus,
      action: () => navigate('/products/new'),
      color: 'bg-blue-600 hover:bg-blue-700'
    },
    {
      title: 'View Inventory',
      description: 'Check stock levels',
      icon: Eye,
      action: () => navigate('/inventory'),
      color: 'bg-green-600 hover:bg-green-700'
    },
    {
      title: 'Generate Report',
      description: 'Create business reports',
      icon: FileText,
      action: () => navigate('/reports'),
      color: 'bg-purple-600 hover:bg-purple-700'
    },
    {
      title: 'Settings',
      description: 'Manage preferences',
      icon: Settings,
      action: () => navigate('/settings'),
      color: 'bg-gray-600 hover:bg-gray-700'
    }
  ];

  const recentActivities = [
    { action: 'New order #1234 received', time: '2 minutes ago', type: 'order' },
    { action: 'Product "Coffee Beans" updated', time: '15 minutes ago', type: 'product' },
    { action: 'User John Doe registered', time: '1 hour ago', type: 'user' },
    { action: 'Inventory adjusted for "Sugar"', time: '2 hours ago', type: 'inventory' }
  ];

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 space-y-4 sm:space-y-0">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600 mt-1">{getCurrentTime()}</p>
          </div>
          
        </div>

        {/* Welcome Card */}
        <Card className="mb-8 bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold mb-2">
                  Welcome back, {user?.name || user?.email?.split('@')[0]}!
                </h2>
                <p className="text-blue-100 mb-1">Role: {user?.role}</p>
                {organization && (
                  <p className="text-blue-100">Organization: {organization.name}</p>
                )}
              </div>
              <div className="hidden sm:block">
                <Activity className="h-16 w-16 text-blue-200" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsData.map((stat, index) => {
            const IconComponent = stat.icon;
            return (
              <Card key={index} className="hover:shadow-lg transition-shadow duration-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
                      <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                      <p className="text-sm text-green-600 font-medium">{stat.change} from last month</p>
                    </div>
                    <div className={`p-3 rounded-full ${stat.bgColor}`}>
                      <IconComponent className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Quick Actions */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5" />
                  <span>Quick Actions</span>
                </CardTitle>
                <CardDescription>Frequently used actions for your business</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {quickActions.map((action, index) => {
                    const IconComponent = action.icon;
                    return (
                      <Button
                        key={index}
                        variant="outline"
                        className="h-auto p-4 flex flex-col items-start space-y-2 hover:bg-gray-50"
                        onClick={action.action}
                      >
                        <div className={`p-2 rounded-lg text-white ${action.color}`}>
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <div className="text-left">
                          <p className="font-semibold text-gray-900">{action.title}</p>
                          <p className="text-sm text-gray-600">{action.description}</p>
                        </div>
                      </Button>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Recent Activity */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Recent Activity</span>
                </CardTitle>
                <CardDescription>Latest updates in your system</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivities.map((activity, index) => (
                    <div key={index} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-gray-50">
                      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {activity.action}
                        </p>
                        <p className="text-xs text-gray-500">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
              <CardFooter>
                <Button variant="outline" size="sm" className="w-full">
                  View All Activity
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>

        {/* Role-based Cards */}
        {(user?.role === 'admin' || user?.role === 'manager') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
            {user?.role === 'admin' && (
              <Card className="border-orange-200 bg-orange-50/50">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2 text-orange-800">
                    <Settings className="h-5 w-5" />
                    <span>Admin Panel</span>
                  </CardTitle>
                  <CardDescription>Administrative tools and system management</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-700">Manage users, organizations, and system settings.</p>
                </CardContent>
                <CardFooter>
                  <Button onClick={() => navigate('/admin')} className="bg-orange-600 hover:bg-orange-700">
                    Go to Admin Panel
                  </Button>
                </CardFooter>
              </Card>
            )}

            <Card className="border-green-200 bg-green-50/50">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-green-800">
                  <FileText className="h-5 w-5" />
                  <span>Reports & Analytics</span>
                </CardTitle>
                <CardDescription>View detailed business insights and reports</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700">Generate comprehensive reports and analyze business performance.</p>
              </CardContent>
              <CardFooter>
                <Button onClick={() => navigate('/reports')} className="bg-green-600 hover:bg-green-700">
                  View Reports
                </Button>
              </CardFooter>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}