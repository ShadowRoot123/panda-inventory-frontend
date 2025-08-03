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
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
  code: z.string().optional(),
  type: z.enum(['Warehouse', 'Store', 'Distribution Center', 'Other'], {
    required_error: 'Location type is required',
  }),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip_code: z.string().optional(),
  country: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email('Invalid email address').optional().or(z.literal('')),
  manager_name: z.string().optional(),
  description: z.string().optional(),
  is_active: z.boolean().default(true),
});

type LocationFormData = z.infer<typeof locationFormSchema>;

interface LocationFormProps {
  mode: 'create' | 'edit';
}

export default function LocationForm({ mode }: LocationFormProps) {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [isSubmitting, setIsSubmitting] = useState(false);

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
      code: '',
      type: 'Warehouse',
      address: '',
      city: '',
      state: '',
      zip_code: '',
      country: '',
      phone: '',
      email: '',
      manager_name: '',
      description: '',
      is_active: true,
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
        code: location.code || '',
        type: location.type as 'Warehouse' | 'Store' | 'Distribution Center' | 'Other',
        address: location.address || '',
        city: location.city || '',
        state: location.state || '',
        zip_code: location.zip_code || '',
        country: location.country || '',
        phone: location.phone || '',
        email: location.email || '',
        manager_name: location.manager_name || '',
        description: location.description || '',
        is_active: location.is_active,
      });
    }
  }, [mode, location, form]);

  useEffect(() => {
    if (error) {
      console.error('Location form error:', error);
      clearLocationError();
    }
  }, [error, clearLocationError]);

  const onSubmit = async (data: LocationFormData) => {
    setIsSubmitting(true);
    try {
      const locationData: CreateLocationRequest = {
        ...data,
        email: data.email || undefined,
      };

      if (mode === 'create') {
        await createLocation(locationData);
        navigate('/inventory/locations');
      } else if (mode === 'edit' && id) {
        await updateLocation(id, locationData);
        navigate('/inventory/locations');
      }
    } catch (error) {
      console.error('Failed to save location:', error);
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
                Basic Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Location Code</FormLabel>
                      <FormControl>
                        <Input placeholder="WH-001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select location type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Warehouse">Warehouse</SelectItem>
                          <SelectItem value="Store">Store</SelectItem>
                          <SelectItem value="Distribution Center">Distribution Center</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="manager_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Manager Name</FormLabel>
                      <FormControl>
                        <Input placeholder="John Doe" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Additional details about this location..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="is_active"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active Status</FormLabel>
                      <div className="text-sm text-muted-foreground">
                        Enable this location for inventory operations
                      </div>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Address Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Street Address</FormLabel>
                    <FormControl>
                      <Input placeholder="123 Main Street" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="city"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>City</FormLabel>
                      <FormControl>
                        <Input placeholder="New York" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="state"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>State/Province</FormLabel>
                      <FormControl>
                        <Input placeholder="NY" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="zip_code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ZIP/Postal Code</FormLabel>
                      <FormControl>
                        <Input placeholder="10001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="country"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Country</FormLabel>
                    <FormControl>
                      <Input placeholder="United States" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <Input placeholder="+1 (555) 123-4567" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="warehouse@company.com" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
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