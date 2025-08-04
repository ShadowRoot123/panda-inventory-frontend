import { Routes, Route, Navigate } from 'react-router-dom'
import { isAuthenticated } from '../lib/auth'
import ProtectedRoute from '../components/protected-route'
import SignIn from '../features/auth/sign-in'
import { UserRole } from '../lib/auth'
import Unauthorized from '../features/unauthorized'
import { AuthenticatedLayout } from '../components/layout/authenticated-layout'
import Dashboard from '../features/dashboard'
import { ProductsPage } from '../features/products'
import {
  ProductGroupsPage,
  CreateProductGroupPage,
  EditProductGroupPage,
  ProductGroupDetailPage,
} from '../features/product-groups'

// Inventory pages
import InventoryPage from '../pages/inventory/inventory'
import InventoryFormPage from '../pages/inventory/inventory-form'
import InventoryAdjustmentsPage from '../pages/inventory/inventory-adjustments'
import InventoryAdjustmentFormPage from '../pages/inventory/inventory-adjustment-form'
import InventoryAdjustmentDetailsPage from '../pages/inventory/inventory-adjustment-details'
import InventoryAdjustmentDraftsPage from '../pages/inventory/inventory-adjustment-drafts'
import LocationsPage from '../pages/inventory/locations'
import LocationFormPage from '../pages/inventory/location-form'

// Error pages
import NotFoundError from '../features/errors/not-found-error'
import UnauthorizedError from '../features/errors/unauthorized-error'
import ForbiddenError from '../features/errors/forbidden'
import GeneralError from '../features/errors/general-error'
import MaintenanceError from '../features/errors/maintenance-error'

// Settings
import Settings from '../features/settings'

// POS pages
import POSPage from '../pages/pos/pos'
import OrdersPage from '../pages/pos/orders'
import OrderDetailsPage from '../pages/pos/order-details'
import OrderFormPage from '../pages/pos/order-form'
import SignUp from '@/features/auth/sign-up'

export function AppRouter() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/auth/sign-in" element={<SignIn />} />
      <Route path="/auth/sign-up" element={<SignUp />} />
      <Route path="/unauthorized" element={<Unauthorized />} />
      
      {/* Error pages */}
      <Route path="/401" element={<UnauthorizedError />} />
      <Route path="/403" element={<ForbiddenError />} />
      <Route path="/404" element={<NotFoundError />} />
      <Route path="/500" element={<GeneralError />} />
      <Route path="/503" element={<MaintenanceError />} />
      
      {/* Redirect from root to dashboard or login */}
      <Route 
        path="/" 
        element={<Navigate to={isAuthenticated() ? "/dashboard" : "/auth/sign-in"} replace />} 
      />
      
      {/* Protected routes for all authenticated users */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AuthenticatedLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<div>User Profile (Coming Soon)</div>} />
          
          {/* Products routes */}
          <Route path="/products/*" element={<ProductsPage />} />
          
          {/* Product Groups routes */}
          <Route path="/product-groups" element={<ProductGroupsPage />} />
          <Route path="/product-groups/new" element={<CreateProductGroupPage />} />
          <Route path="/product-groups/:id" element={<ProductGroupDetailPage />} />
          <Route path="/product-groups/:id/edit" element={<EditProductGroupPage />} />
          
          {/* Inventory routes */}
          <Route path="/inventory" element={<InventoryPage />} />
          <Route path="/inventory/new" element={<InventoryFormPage />} />
          <Route path="/inventory/:id/edit" element={<InventoryFormPage />} />
          
          {/* Inventory Adjustments routes */}
          <Route path="/inventory/adjustments" element={<InventoryAdjustmentsPage />} />
          <Route path="/inventory/adjustments/drafts" element={<InventoryAdjustmentDraftsPage />} />
          <Route path="/inventory/adjustments/new" element={<InventoryAdjustmentFormPage />} />
          <Route path="/inventory/adjustments/:id" element={<InventoryAdjustmentDetailsPage />} />
          <Route path="/inventory/adjustments/:id/edit" element={<InventoryAdjustmentFormPage />} />
          
          {/* Locations routes */}
          <Route path="/inventory/locations" element={<LocationsPage />} />
          <Route path="/inventory/locations/new" element={<LocationFormPage />} />
          <Route path="/inventory/locations/:id/edit" element={<LocationFormPage />} />
          
          {/* POS routes */}
          <Route path="/pos" element={<POSPage />} />
          <Route path="/pos/orders" element={<OrdersPage />} />
          <Route path="/pos/orders/new" element={<OrderFormPage />} />
          <Route path="/pos/orders/:id" element={<OrderDetailsPage />} />
          <Route path="/pos/orders/:id/edit" element={<OrderFormPage />} />
          
          {/* Settings routes */}
          <Route path="/settings" element={<Settings />} />
          <Route path="/settings/account" element={<div>Account Settings (Coming Soon)</div>} />
          <Route path="/settings/appearance" element={<div>Appearance Settings (Coming Soon)</div>} />
          <Route path="/settings/notifications" element={<div>Notification Settings (Coming Soon)</div>} />
          <Route path="/settings/display" element={<div>Display Settings (Coming Soon)</div>} />
        </Route>
      </Route>
      
      {/* Admin only routes */}
      <Route element={<ProtectedRoute allowedRoles={UserRole.ADMIN} />}>
        <Route element={<AuthenticatedLayout />}>
          <Route path="/admin/*" element={<div>Admin Panel (Coming Soon)</div>} />
        </Route>
      </Route>
      
      {/* Manager routes */}
      <Route element={<ProtectedRoute allowedRoles={[UserRole.ADMIN, UserRole.MANAGER]} />}>
        <Route element={<AuthenticatedLayout />}>
          <Route path="/reports/*" element={<div>Reports (Coming Soon)</div>} />
        </Route>
      </Route>
      
      {/* Catch all route - redirect to 404 */}
      <Route path="*" element={<Navigate to="/404" replace />} />
    </Routes>
  )
}