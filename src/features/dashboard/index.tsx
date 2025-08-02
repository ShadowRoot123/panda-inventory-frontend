import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Header } from '@/components/layout/header';
import { Main } from '@/components/layout/main';
import { useUser, useOrganization, useAuthStore } from '@/features/auth/stores';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const navigate = useNavigate();
  const user = useUser();
  const organization = useOrganization();
  const { logout } = useAuthStore();

  const handleLogout = () => {
    logout();
    navigate('/auth/sign-in');
  };

  return (
    <>
      <Header>
        <div className="flex justify-between items-center w-full">
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <Button variant="outline" onClick={handleLogout}>Logout</Button>
        </div>
      </Header>
      <Main className="container mx-auto">

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Welcome, {user?.name || user?.email}</CardTitle>
            <CardDescription>Role: {user?.role}</CardDescription>
            {organization && (
              <CardDescription>Organization: {organization.name}</CardDescription>
            )}
          </CardHeader>
          <CardContent>
            <p>This is a protected dashboard page that requires authentication.</p>
          </CardContent>
          <CardFooter>
            <Button variant="outline" onClick={() => navigate('/profile')}>View Profile</Button>
          </CardFooter>
        </Card>

        {user?.role === 'admin' && (
          <Card>
            <CardHeader>
              <CardTitle>Admin Panel</CardTitle>
              <CardDescription>Administrative tools</CardDescription>
            </CardHeader>
            <CardContent>
              <p>This card is only visible to administrators.</p>
            </CardContent>
            <CardFooter>
              <Button onClick={() => navigate('/admin')}>Go to Admin Panel</Button>
            </CardFooter>
          </Card>
        )}

        {(user?.role === 'admin' || user?.role === 'manager') && (
          <Card>
            <CardHeader>
              <CardTitle>Reports</CardTitle>
              <CardDescription>View and generate reports</CardDescription>
            </CardHeader>
            <CardContent>
              <p>This card is only visible to admins and managers.</p>
            </CardContent>
            <CardFooter>
              <Button onClick={() => navigate('/reports')}>View Reports</Button>
            </CardFooter>
          </Card>
        )}
      </div>
      </Main>
    </>
  );
}