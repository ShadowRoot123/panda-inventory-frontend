import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { getUserInfo } from '@/lib/auth';
import { useNavigate } from 'react-router-dom';

export default function Unauthorized() {
  const navigate = useNavigate();
  const userInfo = getUserInfo();

  return (
    <div className='bg-background container grid h-svh max-w-none items-center justify-center'>
      <Card className='w-[450px] mx-auto'>
        <CardHeader>
          <CardTitle className='text-2xl'>Access Denied</CardTitle>
          <CardDescription>
            You don't have permission to access this page.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='space-y-4'>
            <p>
              Your current role <span className='font-semibold'>{userInfo?.role || 'Unknown'}</span> doesn't have the necessary permissions to view this resource.
            </p>
            <p>
              Please contact your administrator if you believe this is an error.
            </p>
          </div>
        </CardContent>
        <CardFooter className='flex justify-between'>
          <Button variant='outline' onClick={() => navigate(-1)}>
            Go Back
          </Button>
          <Button onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </Button>
        </CardFooter>
      </Card>
    </div>
  );
}