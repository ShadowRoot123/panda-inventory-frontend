import React, { Component, type ErrorInfo, type ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import GeneralError from '../features/errors/general-error'

interface Props {
  children?: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
}

class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  }

  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo)
    
    // You can also log the error to an error reporting service here
    // Example: logErrorToService(error, errorInfo)
  }

  public render() {
    if (this.state.hasError) {
      // Check if it's a navigation error or route not found
      if (this.state.error?.message?.includes('404') || 
          this.state.error?.message?.includes('not found')) {
        return <Navigate to="/404" replace />
      }
      
      // Check if it's an authorization error
      if (this.state.error?.message?.includes('401') || 
          this.state.error?.message?.includes('unauthorized')) {
        return <Navigate to="/401" replace />
      }
      
      // Check if it's a forbidden error
      if (this.state.error?.message?.includes('403') || 
          this.state.error?.message?.includes('forbidden')) {
        return <Navigate to="/403" replace />
      }
      
      // For custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback
      }
      
      // Default to general error page
      return <GeneralError />
    }

    return this.props.children
  }
}

export default ErrorBoundary

// Hook version for functional components
export function useErrorHandler() {
  return (error: Error, errorInfo?: ErrorInfo) => {
    console.error('Error caught by hook:', error, errorInfo)
    
    // Navigate to appropriate error page based on error type
    if (error.message?.includes('404')) {
      window.location.href = '/404'
    } else if (error.message?.includes('401')) {
      window.location.href = '/401'
    } else if (error.message?.includes('403')) {
      window.location.href = '/403'
    } else {
      window.location.href = '/500'
    }
  }
}