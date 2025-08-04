import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import {
  IconArrowLeft,
  IconDeviceFloppy,
  IconMapPin,
} from '@tabler/icons-react';
import {
  useInventoryStore,
  useLocationById,
  useLocationLoading,
  useLocationError,
} from '../stores/inventory-store';
import type { CreateLocationRequest } from '@/types/inventory';

const locationFormSchema = z.object({
  name: z.string().min(1, 'Location name is required'),
  address: z.string().optional(),
  contact_number: z.string().optional(),
  location_type: z.enum(['warehouse', 'shop', 'both'], {
    required_error: 'Location type is required',
  }),
});

type LocationFormData = z.infer<typeof locationFormSchema>;

interface LocationFormProps {
  mode: 'create' | 'edit';
}

export default function LocationForm({ mode }: LocationFormProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();

  const location = useLocationById(id || '');
  const isLoading = useLocationLoading();
  const error = useLocationError();

  const {
    fetchLocationById,
    createLocation,
    updateLocation,
    clearLocationError,
  } = useInventoryStore();

  const form = useForm<LocationFormData>({
    resolver: zodResolver(locationFormSchema),
    defaultValues: {
      name: '',
      address: '',
      contact_number: '',
      location_type: 'warehouse',
    },
  });

  useEffect(() => {
    if (mode === 'edit' && id) {
      fetchLocationById(id);
    }
  }, [mode, id, fetchLocationById]);

  useEffect(() => {
    if (mode === 'edit' && location) {
      form.reset({
        name: location.name,
        address: location.address || '',
        contact_number: location.contact_number || '',
        location_type: location.location_type as 'warehouse' | 'shop' | 'both',
      });
    }
  }, [mode, location, form]);

  useEffect(() => {
    if (error) {
      console.error('Location form error:', error);
      // Parse validation errors and set them on the form
      try {
        const errorData = JSON.parse(error);
        if (errorData.errors) {
          Object.keys(errorData.errors).forEach((field) => {
            const fieldName = field as keyof LocationFormData;
            // Check if the field exists in our form schema
            if (fieldName === 'name' || fieldName === 'address' || fieldName === 'contact_number' || fieldName === 'location_type') {
              const errorMessages = Array.isArray(errorData.errors[field]) 
                ? errorData.errors[field] 
                : [errorData.errors[field]];
              form.setError(fieldName, {
                type: 'server',
                message: errorMessages[0] || `${field} is invalid`
              });
            }
          });
        } else {
          // Show general error message
          toast.error(errorData.message || error);
        }
      } catch {
        // If error is not JSON, show generic error
        toast.error(error);
      }
      clearLocationError();
    }
  }, [error, clearLocationError, form, toast]);

  const onSubmit = async (data: LocationFormData) => {
    setIsSubmitting(true);
    // Clear any previous form errors
    form.clearErrors();
    
    try {
      const locationData: CreateLocationRequest = {
        name: data.name,
        address: data.address,
        contact_number: data.contact_number,
        location_type: data.location_type,
      };

      if (mode === 'create') {
        const result = await createLocation(locationData);
        if (result) {
          toast.success('Location created successfully');
          navigate('/inventory/locations');
        } else {
          // Error will be handled by the error useEffect
          toast.error('Failed to create location. Please check the form for errors.');
        }
      } else if (mode === 'edit' && id) {
        const result = await updateLocation(id, locationData);
        if (result) {
          toast.success('Location updated successfully');
          navigate('/inventory/locations');
        } else {
          // Error will be handled by the error useEffect
          toast.error('Failed to update location. Please check the form for errors.');
        }
      }
    } catch (error) {
      console.error('Failed to save location:', error);
      toast.error('Failed to save location. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading && mode === 'edit') {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-muted-foreground">Loading location...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button variant="ghost" onClick={() => navigate('/inventory/locations')}>
            <IconArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">
              {mode === 'create' ? 'New Location' : 'Edit Location'}
            </h1>
            <p className="text-muted-foreground">
              {mode === 'create' 
                ? 'Create a new warehouse or storage location'
                : 'Modify the location details'
              }
            </p>
          </div>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <IconMapPin className="mr-2 h-5 w-5" />
                Location Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Main Warehouse" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="location_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location Type *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select location type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="warehouse">Warehouse</SelectItem>
                        <SelectItem value="shop">Shop</SelectItem>
                        <SelectItem value="both">Both</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Enter the full address of this location..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="contact_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Number</FormLabel>
                    <FormControl>
                      <Input placeholder="+1 (555) 123-4567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <div className="flex justify-end space-x-4">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => navigate('/inventory/locations')}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              <IconDeviceFloppy className="mr-2 h-4 w-4" />
              {isSubmitting ? 'Saving...' : mode === 'create' ? 'Create Location' : 'Update Location'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}