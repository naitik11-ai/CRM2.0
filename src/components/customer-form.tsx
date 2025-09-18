
'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { format } from 'date-fns';
import { CalendarIcon, User, Phone, Building, Hash, CheckSquare, MessageSquare, Users } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Switch } from '@/components/ui/switch';
import { type Customer, type PropertyType } from '@/types';
import { Checkbox } from './ui/checkbox';

const formSchema = z.object({
  name: z.string(),
  phone: z.string().optional(),
  whatsappNo: z.string().optional(),
  sameAsPhone: z.boolean().default(false),
  visitedDate: z.date().optional(),
  followUpDate: z.date().optional(),
  propertyType: z.string().optional(),
  unitNumber: z.string().optional(),
  isBooked: z.boolean().default(false),
  siteId: z.string(),
  followUpCompleted: z.boolean().default(false),
  referenceBy: z.string().optional(),
}).refine(data => {
    if (data.visitedDate && data.followUpDate) {
        return data.followUpDate > data.visitedDate;
    }
    return true;
}, {
  message: "Follow-up date must be after the visit date.",
  path: ["followUpDate"],
});

type FormValues = z.infer<typeof formSchema>;

interface CustomerFormProps {
  onSave: (customer: Omit<Customer, 'id'>) => void;
  customer: Customer | null;
  siteId: string;
}

const formatPropertyTypeForDisplay = (propertyType?: PropertyType): string => {
    if (!propertyType) return '';
    switch (propertyType) {
        case '1-bhk': return '1';
        case '2-bhk': return '2';
        case '3-bhk': return '3';
        case 'row-house': return 'R';
        default: return '';
    }
}

export default function CustomerForm({ onSave, customer, siteId }: CustomerFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      phone: '',
      whatsappNo: '',
      isBooked: false,
      siteId: siteId,
      propertyType: '',
      unitNumber: '',
      followUpCompleted: false,
      sameAsPhone: false,
      referenceBy: '',
    },
  });
  
  const sameAsPhone = form.watch('sameAsPhone');
  const phoneValue = form.watch('phone');

  useEffect(() => {
    if (sameAsPhone) {
      form.setValue('whatsappNo', phoneValue);
    }
  }, [sameAsPhone, phoneValue, form]);

  useEffect(() => {
    if (customer) {
      const same = customer.phone === customer.whatsappNo && !!customer.phone;
      form.reset({
        ...customer,
        propertyType: formatPropertyTypeForDisplay(customer.propertyType),
        visitedDate: customer.visitedDate ? new Date(customer.visitedDate) : undefined,
        followUpDate: customer.followUpDate ? new Date(customer.followUpDate) : undefined,
        sameAsPhone: same,
        referenceBy: customer.referenceBy || '',
      });
    } else {
      form.reset({
        name: '',
        phone: '',
        whatsappNo: '',
        isBooked: false,
        siteId: siteId,
        propertyType: '',
        unitNumber: '',
        visitedDate: undefined,
        followUpDate: undefined,
        followUpCompleted: false,
        sameAsPhone: false,
        referenceBy: '',
      });
    }
  }, [customer, form, siteId]);

  const formatPropertyTypeForSaving = (value?: string): PropertyType | undefined => {
      if (!value) return undefined;
      const lowerValue = value.toLowerCase().trim();
      if (lowerValue === '1') return '1-bhk';
      if (lowerValue === '2') return '2-bhk';
      if (lowerValue === '3') return '3-bhk';
      if (lowerValue === 'r') return 'row-house';
      if (lowerValue.includes('1')) return '1-bhk';
      if (lowerValue.includes('2')) return '2-bhk';
      if (lowerValue.includes('3')) return '3-bhk';
      if (lowerValue.includes('row')) return 'row-house';
      return undefined; 
  }

  function onSubmit(values: FormValues) {
    const formattedPropertyType = formatPropertyTypeForSaving(values.propertyType);
    
    const customerData = {
      ...values,
      propertyType: formattedPropertyType,
      visitedDate: values.visitedDate?.toISOString(),
      followUpDate: values.followUpDate?.toISOString(),
      status: values.isBooked ? 'booked' : 'pending',
      followUpCompleted: customer ? values.followUpCompleted : false,
      whatsappNo: values.sameAsPhone ? values.phone : values.whatsappNo,
    };
    onSave(customerData as Omit<Customer, 'id'>);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-4">
        <FormField
          control={form.control}
          name="name"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center"><User className="mr-2 h-4 w-4" />Name</FormLabel>
              <FormControl>
                <Input placeholder="e.g. John Doe" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center"><Phone className="mr-2 h-4 w-4" />Phone Number</FormLabel>
              <FormControl>
                <Input type="number" placeholder="e.g. 1234567890" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <div className="sm:col-span-2 grid gap-2">
            <FormField
              control={form.control}
              name="whatsappNo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="flex items-center"><MessageSquare className="mr-2 h-4 w-4" />WhatsApp Number</FormLabel>
                  <FormControl>
                    <Input type="number" placeholder="e.g. 1234567890" {...field} disabled={sameAsPhone} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
            control={form.control}
            name="sameAsPhone"
            render={({ field }) => (
                <FormItem className="flex flex-row items-center space-x-2 space-y-0 mt-2">
                    <FormControl>
                        <Checkbox checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                    <FormLabel className="font-normal">
                        Same as Phone Number
                    </FormLabel>
                </FormItem>
            )}
            />
        </div>
        <FormField
          control={form.control}
          name="visitedDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="flex items-center"><CalendarIcon className="mr-2 h-4 w-4" />Visited Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={field.value} onSelect={(date) => {
                      field.onChange(date);
                      if(date) form.setValue('followUpCompleted', false);
                  }} initialFocus />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="followUpDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel className="flex items-center"><CalendarIcon className="mr-2 h-4 w-4" />Follow-up Date</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={'outline'}
                      className={cn(
                        'w-full justify-start text-left font-normal',
                        !field.value && 'text-muted-foreground'
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar mode="single" selected={field.value} onSelect={(date) => {
                       field.onChange(date);
                       if(date) form.setValue('followUpCompleted', false);
                  }} initialFocus />
                </PopoverContent>
              </Popover>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="propertyType"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center"><Building className="mr-2 h-4 w-4" />Property Type</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. 1, 2, 3 or R (optional)" {...field} />
                </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="unitNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel className="flex items-center"><Hash className="mr-2 h-4 w-4" />Unit / Row House No.</FormLabel>
                <FormControl>
                  <Input placeholder="e.g. A-101 or R-5 (optional)" {...field} />
                </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="referenceBy"
          render={({ field }) => (
            <FormItem className="sm:col-span-2">
              <FormLabel className="flex items-center"><Users className="mr-2 h-4 w-4" />Reference By</FormLabel>
              <FormControl>
                <Input placeholder="e.g. Jane Smith (optional)" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="isBooked"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 sm:col-span-2">
              <div className="space-y-0.5">
                <FormLabel className="text-base flex items-center"><CheckSquare className="mr-2 h-4 w-4" />Booking Status</FormLabel>
              </div>
              <FormControl>
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              </FormControl>
            </FormItem>
          )}
        />
        
        <div className="sm:col-span-2 flex justify-end">
          <Button type="submit" className="w-full sm:w-auto bg-[#00c6ab] hover:bg-[#00c6ab]/90 text-black font-bold">Save Client</Button>
        </div>
      </form>
    </Form>
  );
}
