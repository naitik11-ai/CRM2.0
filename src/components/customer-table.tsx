
'use client';

import { useState } from 'react';
import { type Customer } from '@/types';
import { format, isToday, isPast, startOfDay } from 'date-fns';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { MoreHorizontal, Info, Pencil, Trash2, PhoneCall, Users, Search, Bell, CheckCircle2, MessageSquare } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu"
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from './ui/skeleton';
import { cn } from '@/lib/utils';

interface CustomerTableProps {
  customers: Customer[];
  onDeleteCustomer: (id: string) => void;
  onEditCustomer: (customer: Customer) => void;
  onMarkAsCalled: (id: string) => void;
  loading: boolean;
}

export default function CustomerTable({ customers, onDeleteCustomer, onEditCustomer, onMarkAsCalled, loading }: CustomerTableProps) {
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [isDeleteAlertOpen, setIsDeleteAlertOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');

  const handleOpenDetails = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDetailDialogOpen(true);
  };

  const handleOpenDeleteAlert = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDeleteAlertOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (selectedCustomer) {
      onDeleteCustomer(selectedCustomer.id);
      setIsDeleteAlertOpen(false);
      setSelectedCustomer(null);
    }
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesFilter = () => {
        if (filter === 'all') return true;
        if (filter === 'booked') return customer.isBooked;
        if (filter === 'not-booked') return !customer.isBooked;
        return true;
    };
    const matchesSearch = () => {
        if (!searchTerm) return true;
        const lowerSearch = searchTerm.toLowerCase();
        return (
          customer.name.toLowerCase().includes(lowerSearch) ||
          (customer.referenceBy && customer.referenceBy.toLowerCase().includes(lowerSearch))
        );
    };
    return matchesFilter() && matchesSearch();
  }).sort((a, b) => {
    if (!a.followUpDate || !b.followUpDate) {
        if (a.followUpDate) return -1;
        if (b.followUpDate) return 1;
        return 0;
    }
    const aDate = startOfDay(new Date(a.followUpDate));
    const bDate = startOfDay(new Date(b.followUpDate));
    const today = startOfDay(new Date());

    const aIsToday = aDate.getTime() === today.getTime();
    const bIsToday = bDate.getTime() === today.getTime();

    if (aIsToday && !bIsToday) return -1;
    if (!aIsToday && bIsToday) return 1;

    // If both are not today, sort by date proximity (past dates first, then future dates)
    if (!aIsToday && !bIsToday) {
      const aIsPast = isPast(aDate);
      const bIsPast = isPast(bDate);
      if (aIsPast && !bIsPast) return -1;
      if (!aIsPast && bIsPast) return 1;
    }
    
    return aDate.getTime() - bDate.getTime();
  });


  const renderDropdown = (customer: Customer) => (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 bg-card border-border">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => handleOpenDetails(customer)}>
          <Info className="mr-2 h-4 w-4" />
          <span>View Details</span>
        </DropdownMenuItem>
        {!customer.followUpCompleted && customer.followUpDate && (
          <DropdownMenuItem onClick={() => onMarkAsCalled(customer.id)}>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              <span>Mark as Called</span>
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => onEditCustomer(customer)}>
            <Pencil className="mr-2 h-4 w-4" />
            <span>Edit</span>
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => handleOpenDeleteAlert(customer)} className="text-red-400 focus:text-red-400 focus:bg-red-500/10">
          <Trash2 className="mr-2 h-4 w-4" />
          <span>Delete</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );

  return (
    <>
      <Card className="bg-card shadow-lg">
        <CardHeader className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <CardTitle>Client Management</CardTitle>
          </div>
          <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto">
            <div className="relative w-full sm:w-auto">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                    placeholder="Search clients..." 
                    className="pl-9 w-full sm:w-48"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Select value={filter} onValueChange={setFilter}>
              <SelectTrigger className="w-full sm:w-[180px]">
                <SelectValue placeholder="All Clients" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Clients</SelectItem>
                <SelectItem value="booked">Booked</SelectItem>
                <SelectItem value="not-booked">Not Booked</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="block md:hidden">
              {loading ? (
                 Array.from({length: 3}).map((_, i) => (
                    <Card key={i} className="mb-4 p-4 border-border bg-card">
                      <div className="flex justify-between items-start">
                        <div>
                          <Skeleton className="h-5 w-32 mb-2" />
                          <Skeleton className="h-4 w-24" />
                        </div>
                        <Skeleton className="h-8 w-8 rounded-md" />
                      </div>
                      <div className="mt-4 space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-3/4" />
                      </div>
                      <div className="mt-4 flex justify-end">
                         <Skeleton className="h-9 w-24 rounded-md" />
                      </div>
                    </Card>
                 ))
              ) : filteredCustomers.length > 0 ? (
                filteredCustomers.map((customer) => {
                    const followUpDate = customer.followUpDate ? new Date(customer.followUpDate) : null;
                    const needsFollowUp = followUpDate && (isToday(followUpDate) || isPast(followUpDate)) && !customer.followUpCompleted;
                    return (
                        <Card key={customer.id} className={cn("mb-4 p-4 border-border bg-card", needsFollowUp && !customer.isBooked && "bg-primary/10")}>
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="font-bold text-lg flex items-center">
                                     <div className={`w-3 h-3 rounded-full mr-2 ${customer.isBooked ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                                      {customer.name}
                                    </h3>
                                    {customer.phone && <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1"><PhoneCall className="h-3 w-3" /> {customer.phone}</p>}
                                </div>
                                {renderDropdown(customer)}
                            </div>
                            <div className="mt-4 text-sm space-y-2">
                               {customer.propertyType && <p><strong>Interest:</strong> {customer.propertyType.replace('-', ' ').replace(/(^\\w{1})|(\\s+\\w{1})/g, letter => letter.toUpperCase())} {customer.unitNumber && `(Unit: ${customer.unitNumber})`}</p>}
                               {customer.visitedDate && <p><strong>Visited:</strong> {format(new Date(customer.visitedDate), 'dd MMM yyyy')}</p>}
                               {followUpDate && <p className="flex items-center gap-2"><strong>Follow-up:</strong> {needsFollowUp && !customer.isBooked && <Bell className="h-4 w-4 text-primary animate-pulse" />} <span>{format(followUpDate, 'dd MMM yyyy')}</span></p>}
                               {customer.referenceBy && <p className="flex items-center gap-2"><strong>Ref. By:</strong> <span className="font-medium">{customer.referenceBy}</span></p>}
                            </div>
                            <div className="mt-4 flex justify-end">
                                {customer.phone && <Button size="sm" asChild className="bg-[#00c6ab] hover:bg-[#00c6ab]/90 text-black font-semibold">
                                  <a href={`tel:${customer.phone}`}><PhoneCall className="mr-2 h-4 w-4" /> Call</a>
                                </Button>}
                            </div>
                        </Card>
                    )
                })
              ) : (
                <div className="h-48 text-center flex flex-col justify-center items-center">
                    <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                    <h3 className="mt-4 text-lg font-semibold">{searchTerm ? 'No matching clients' : 'No clients found'}</h3>
                    <p className="text-muted-foreground">{searchTerm ? 'Try a different search term.' : 'Add a new client to get started.'}</p>
                </div>
              )}
          </div>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow className="border-b-white/10">
                  <TableHead>Status</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Project Interest</TableHead>
                  <TableHead>Visit Date</TableHead>
                  <TableHead>Follow-up Date</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({length: 5}).map((_, i) => (
                    <TableRow key={i} className="border-b-white/10">
                      <TableCell><Skeleton className="h-3 w-3 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24 mb-2" /></TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-28 mb-2" />
                        <Skeleton className="h-3 w-24" />
                      </TableCell>
                      <TableCell>
                        <Skeleton className="h-4 w-20 mb-2" />
                        <Skeleton className="h-3 w-16" />
                      </TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                      <TableCell className="text-right">
                         <div className="flex items-center justify-end gap-2">
                           <Skeleton className="h-9 w-24 rounded-md" />
                           <Skeleton className="h-8 w-8 rounded-md" />
                         </div>
                      </TableCell>
                    </TableRow>
                  ))
                ) : filteredCustomers.length > 0 ? (
                  filteredCustomers.map((customer) => {
                    const followUpDate = customer.followUpDate ? new Date(customer.followUpDate) : null;
                    const needsFollowUp = followUpDate && (isToday(followUpDate) || isPast(followUpDate)) && !customer.followUpCompleted;

                    return (
                    <TableRow key={customer.id} className={cn("border-b-white/10", needsFollowUp && !customer.isBooked && "bg-primary/10")}>
                      <TableCell>
                        <div className={`w-3 h-3 rounded-full ${customer.isBooked ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{customer.name}</div>
                      </TableCell>
                      <TableCell>
                        {customer.phone && <div className="flex items-center gap-2"><PhoneCall className="h-3 w-3" /> {customer.phone}</div>}
                        {customer.whatsappNo && <div className="flex items-center gap-2 text-sm text-muted-foreground"><MessageSquare className="h-3 w-3" /> {customer.whatsappNo}</div>}
                      </TableCell>
                      <TableCell>
                        {customer.propertyType && <div className="font-medium">{customer.propertyType.replace('-', ' ').replace(/(^\\w{1})|(\\s+\\w{1})/g, letter => letter.toUpperCase())}</div>}
                        {customer.unitNumber && <div className="text-sm text-muted-foreground">Unit: {customer.unitNumber}</div>}
                      </TableCell>
                      <TableCell>{customer.visitedDate ? format(new Date(customer.visitedDate), 'dd MMM yyyy') : ''}</TableCell>
                      <TableCell>
                         {followUpDate && <div className="flex items-center gap-2">
                           {needsFollowUp && !customer.isBooked && <Bell className="h-4 w-4 text-primary animate-pulse" />}
                           <span>{format(followUpDate, 'dd MMM yyyy')}</span>
                         </div>}
                      </TableCell>
                      <TableCell>{customer.referenceBy}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                            {customer.phone && <Button size="sm" asChild className="bg-[#00c6ab] hover:bg-[#00c6ab]/90 text-black font-semibold">
                             <a href={`tel:${customer.phone}`}><PhoneCall className="mr-2 h-4 w-4" /> Call</a>
                            </Button>}
                            {renderDropdown(customer)}
                        </div>
                      </TableCell>
                    </TableRow>
                  )})
                ) : (
                  <TableRow>
                    <TableCell colSpan={8} className="h-48 text-center">
                      <Users className="mx-auto h-12 w-12 text-muted-foreground" />
                      <h3 className="mt-4 text-lg font-semibold">{searchTerm ? 'No matching clients' : 'No clients found'}</h3>
                      <p className="text-muted-foreground">{searchTerm ? 'Try a different search term.' : 'Add a new client to get started.'}</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      
      {selectedCustomer && (
        <>
          <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle>Client Details</DialogTitle>
                 <DialogDescription>{selectedCustomer.name}</DialogDescription>
              </DialogHeader>
               <div className="space-y-4 py-4 text-sm">
                 <p><strong>Name:</strong> {selectedCustomer.name}</p>
                 <p><strong>Phone:</strong> {selectedCustomer.phone || 'N/A'}</p>
                 <p><strong>WhatsApp:</strong> {selectedCustomer.whatsappNo || 'N/A'}</p>
                 <p><strong>Visited:</strong> {selectedCustomer.visitedDate ? format(new Date(selectedCustomer.visitedDate), 'PPP') : 'N/A'}</p>
                 <p><strong>Follow-up:</strong> {selectedCustomer.followUpDate ? format(new Date(selectedCustomer.followUpDate), 'PPP') : 'N/A'}</p>
                 <p><strong>Property:</strong> {selectedCustomer.propertyType || 'N/A'}</p>
                 <p><strong>Unit:</strong> {selectedCustomer.unitNumber || 'N/A'}</p>
                 <p><strong>Reference By:</strong> {selectedCustomer.referenceBy || 'N/A'}</p>
                 <p><strong>Status:</strong> {selectedCustomer.isBooked ? 'Booked' : 'Prospective'}</p>
                 <p><strong>Follow-up Completed:</strong> {selectedCustomer.followUpCompleted ? 'Yes' : 'No'}</p>
               </div>
            </DialogContent>
          </Dialog>

          <AlertDialog open={isDeleteAlertOpen} onOpenChange={setIsDeleteAlertOpen}>
            <AlertDialogContent className="bg-card border-border">
              <AlertDialogHeader>
                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete the client record for <strong>{selectedCustomer.name}</strong>.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setSelectedCustomer(null)}>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDeleteConfirm} className="bg-red-600 hover:bg-red-600/90">Delete</AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      )}
    </>
  );
}

    
