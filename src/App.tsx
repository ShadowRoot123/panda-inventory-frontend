import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { isAuthenticated } from './lib/auth'
import ProtectedRoute from './components/protected-route'
import { AuthenticatedLayout } from './components/layout/authenticated-layout'
import SignIn from './features/auth/sign-in'
import SignUp from './features/auth/sign-up'
import Unauthorized from './features/unauthorized'
import Dashboard from './features/dashboard'
import Admin from './features/admin'
import Reports from './features/reports'

import './App.css'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/auth/sign-in" element={<SignIn />} />
        <Route path="/auth/sign-up" element={<SignUp />} />
        {/* <Route path="/terms" element={<Terms />} />
        <Route path="/privacy" element={<Privacy />} /> */}
        <Route path="/unauthorized" element={<Unauthorized />} />
        
        {/* Redirect from root to dashboard or login */}
        <Route 
          path="/" 
          element={<Navigate to={isAuthenticated() ? "/dashboard" : "/auth/sign-in"} replace />} 
        />
        
        {/* Protected routes for all authenticated users */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AuthenticatedLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/admin/*" element={<Admin />} />
            <Route path="/reports/*" element={<Reports />} />
          </Route>
        </Route>
        
        {/* Catch all route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
