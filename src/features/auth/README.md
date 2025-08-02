# Authentication Store with Zustand

This directory contains a Zustand-based authentication store that manages user information and organization data when a user signs in.

## Features

- **User Authentication**: Login, logout, and user session management
- **Organization Management**: Automatically fetches and stores user's organization data
- **Persistent State**: Uses Zustand's persist middleware to maintain auth state across browser sessions
- **Error Handling**: Centralized error management for auth operations
- **Loading States**: Built-in loading indicators for async operations

## Store Structure

### State
- `user`: Current user information (id, email, name, role)
- `organization`: User's organization data
- `isAuthenticated`: Boolean indicating if user is logged in
- `isLoading`: Loading state for async operations
- `error`: Error messages from auth operations

### Actions
- `login(email, password)`: Authenticate user and fetch organization data
- `logout()`: Clear user session and reset state
- `setUser(user)`: Manually set user data
- `setOrganization(organization)`: Manually set organization data
- `fetchCurrentUser()`: Fetch current user from API
- `fetchUserOrganization()`: Fetch user's organization data
- `clearError()`: Clear error state
- `reset()`: Reset entire auth state

## Usage Examples

### Basic Usage in Components

```tsx
import { useAuthStore, useUser, useOrganization } from '@/features/auth/stores';

function MyComponent() {
  const { login, logout, isLoading, error } = useAuthStore();
  const user = useUser();
  const organization = useOrganization();

  const handleLogin = async () => {
    try {
      await login('user@example.com', 'password');
      console.log('Login successful!');
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <div>
      {user ? (
        <div>
          <p>Welcome, {user.name || user.email}!</p>
          <p>Role: {user.role}</p>
          {organization && <p>Organization: {organization.name}</p>}
          <button onClick={logout}>Logout</button>
        </div>
      ) : (
        <button onClick={handleLogin} disabled={isLoading}>
          {isLoading ? 'Logging in...' : 'Login'}
        </button>
      )}
      {error && <p className="error">{error}</p>}
    </div>
  );
}
```

### Using Selectors for Optimized Re-renders

```tsx
import { useUser, useIsAuthenticated, useAuthLoading } from '@/features/auth/stores';

function UserProfile() {
  const user = useUser();
  const isAuthenticated = useIsAuthenticated();
  const isLoading = useAuthLoading();

  if (isLoading) return <div>Loading...</div>;
  if (!isAuthenticated) return <div>Please log in</div>;

  return (
    <div>
      <h1>{user?.name}</h1>
      <p>{user?.email}</p>
    </div>
  );
}
```

### App Initialization

```tsx
import { AuthProvider } from '@/features/auth/components/auth-provider';

function App() {
  return (
    <AuthProvider>
      {/* Your app components */}
    </AuthProvider>
  );
}
```

## Files Structure

```
src/features/auth/
├── stores/
│   ├── auth-store.ts          # Main Zustand store
│   └── index.ts               # Store exports
├── hooks/
│   └── use-auth-init.ts       # Hook for app initialization
├── components/
│   ├── auth-provider.tsx      # Provider component for app
│   └── user-info.tsx          # Example usage component
└── README.md                  # This documentation
```

## Integration with Existing Code

The auth store integrates with your existing services:
- Uses `AuthService` for API calls
- Uses `OrganizationService` for organization data
- Uses `@/lib/auth` for token management
- Maintains compatibility with existing auth flow

## Persistence

The store automatically persists the following data to localStorage:
- User information
- Organization data
- Authentication status

Sensitive data like tokens are handled by the existing `@/lib/auth` module.

## Error Handling

Errors are automatically caught and stored in the `error` state. Use the `clearError()` action to reset error state when needed.

## TypeScript Support

Full TypeScript support with proper type definitions for:
- User interface
- Organization interface
- Store state and actions
- Hook return types