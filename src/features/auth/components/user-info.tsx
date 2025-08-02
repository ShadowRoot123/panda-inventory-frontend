import { useUser, useOrganization, useAuthStore } from '../stores/auth-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';

/**
 * Example component showing how to use the auth store
 * Displays current user and organization information
 */
export const UserInfo = () => {
  const user = useUser();
  const organization = useOrganization();
  const { logout, isLoading } = useAuthStore();

  if (!user) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground">No user logged in</p>
        </CardContent>
      </Card>
    );
  }

  const getInitials = (name?: string, email?: string) => {
    if (name) {
      return name.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    if (email) {
      return email.substring(0, 2).toUpperCase();
    }
    return 'U';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-3">
          <Avatar>
            <AvatarFallback>
              {getInitials(user.name, user.email)}
            </AvatarFallback>
          </Avatar>
          <div>
            <h3 className="text-lg font-semibold">
              {user.name || 'User'}
            </h3>
            <p className="text-sm text-muted-foreground">
              {user.email}
            </p>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label className="text-sm font-medium">Role</label>
          <div className="mt-1">
            <Badge variant="secondary">
              {user.role}
            </Badge>
          </div>
        </div>
        
        {organization && (
          <div>
            <label className="text-sm font-medium">Organization</label>
            <div className="mt-1">
              <p className="text-sm">{organization.name}</p>
              <p className="text-xs text-muted-foreground">
                ID: {organization.id}
              </p>
            </div>
          </div>
        )}
        
        <div className="pt-4 border-t">
          <Button 
            variant="outline" 
            onClick={logout}
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? 'Logging out...' : 'Logout'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};