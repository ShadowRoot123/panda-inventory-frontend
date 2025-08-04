import { AxiosError } from 'axios';
import { toast } from '@/hooks/use-toast';

export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  status?: number;
}

/**
 * Handles API errors and displays appropriate toast notifications
 * @param error - The error object from axios or other sources
 * @param defaultMessage - Default message to show if no specific error message is found
 */
export function handleApiError(error: unknown, defaultMessage = 'An error occurred'): void {
  console.error('API Error:', error);

  if (error instanceof AxiosError) {
    const status = error.response?.status;
    const data = error.response?.data as ApiError;

    switch (status) {
      case 400:
        toast.error(data?.message || 'Bad request. Please check your input.');
        break;
      case 401:
        toast.error('Unauthorized. Please log in again.');
        break;
      case 403:
        toast.error('Access denied. You don\'t have permission to perform this action.');
        break;
      case 404:
        toast.error('Resource not found.');
        break;
      case 422:
        // Handle validation errors
        if (data?.errors) {
          const errorMessages = Object.entries(data.errors)
            .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
            .join('\n');
          toast.error(`Validation failed:\n${errorMessages}`);
        } else {
          toast.error(data?.message || 'Validation failed. Please check your input.');
        }
        break;
      case 429:
        toast.error('Too many requests. Please try again later.');
        break;
      case 500:
        toast.error('Internal server error. Please try again later.');
        break;
      case 503:
        toast.error('Service unavailable. Please try again later.');
        break;
      default:
        toast.error(data?.message || defaultMessage);
    }
  } else if (error instanceof Error) {
    toast.error(error.message || defaultMessage);
  } else {
    toast.error(defaultMessage);
  }
}

/**
 * Extracts error message from various error types
 * @param error - The error object
 * @returns The error message string
 */
export function getErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data as ApiError;
    return data?.message || error.message || 'An error occurred';
  }
  
  if (error instanceof Error) {
    return error.message;
  }
  
  return 'An unknown error occurred';
}

/**
 * Checks if an error is a network error
 * @param error - The error object
 * @returns True if it's a network error
 */
export function isNetworkError(error: unknown): boolean {
  return error instanceof AxiosError && !error.response;
}

/**
 * Checks if an error is a validation error (422)
 * @param error - The error object
 * @returns True if it's a validation error
 */
export function isValidationError(error: unknown): boolean {
  return error instanceof AxiosError && error.response?.status === 422;
}