
'use client';

import { useState, useEffect } from 'react';
import { collection, onSnapshot, addDoc, doc, updateDoc, deleteDoc, query, where, getDocs, writeBatch } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { type Customer, type Site } from '@/types';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog"
import { Input } from '@/components/ui/input';
import CustomerForm from '@/components/customer-form';
import CustomerTable from '@/components/customer-table';
import { Plus, Users, Phone, Bell, Building, Trash2, FileDown } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Card } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { isToday, isPast, startOfDay, format } from 'date-fns';

const ConstructionIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-primary">
        <rect x="2" y="6" width="20" height="12" rx="2" />
        <path d="M12 12v6" />
        <path d="M12 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <path d="M12 6V2" />
        <path d="M2 18v-2" />
        <path d="M22 18v-2" />
    </svg>
)

export default function Home() {
  const [sites, setSites] = useState<Site[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCustomerDialogOpen, setIsCustomerDialogOpen] = useState(false);
  const [isSiteDialogOpen, setIsSiteDialogOpen] = useState(false);
  const [isDeleteSiteAlertOpen, setIsDeleteSiteAlertOpen] = useState(false);
  const [newSiteName, setNewSiteName] = useState('');
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [selectedSite, setSelectedSite] = useState<string>('');
  const { toast } = useToast();
  
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.add('dark');
  }, []);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'sites'), (snapshot) => {
        const sitesData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Site));
        setSites(sitesData);
        if (!selectedSite && sitesData.length > 0) {
            setSelectedSite(sitesData[0].id);
        } else if (sitesData.length === 0) {
            setSelectedSite('');
        }
    });
    return () => unsubscribe();
  }, [selectedSite]);
  
  useEffect(() => {
    if (!selectedSite) {
        setCustomers([]);
        setIsLoading(false);
        return;
    };
    setIsLoading(true);
    const q = query(collection(db, 'customers'), where('siteId', '==', selectedSite));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const customersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Customer));
      setCustomers(customersData);
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [selectedSite]);

  const handleOpenCustomerDialog = (customer: Customer | null = null) => {
    setEditingCustomer(customer);
    setIsCustomerDialogOpen(true);
  };
  
  const handleSaveCustomer = async (customerData: Omit<Customer, 'id'>) => {
    if (!selectedSite) {
        toast({ variant: "destructive", title: "Error", description: "Please select a site first."});
        return;
    }
    try {
      if (editingCustomer) {
        const customerDoc = doc(db, 'customers', editingCustomer.id);
        await updateDoc(customerDoc, customerData);
        toast({
          title: "Client Updated",
          description: `${customerData.name} has been successfully updated.`,
        });
      } else {
        await addDoc(collection(db, 'customers'), {...customerData, siteId: selectedSite});
        toast({
          title: "Client Added",
          description: `${customerData.name} has been successfully added.`,
        });
      }
      setIsCustomerDialogOpen(false);
      setEditingCustomer(null);
    } catch (error) {
       console.error("Error saving customer: ", error);
       toast({
        variant: "destructive",
        title: "Error",
        description: "There was a problem saving the client.",
      });
    }
  };

  const handleDeleteCustomer = async (customerId: string) => {
     try {
        await deleteDoc(doc(db, 'customers', customerId));
        toast({
            variant: "destructive",
            title: "Client Deleted",
            description: "The client has been successfully deleted.",
        });
    } catch (error) {
        console.error("Error deleting customer: ", error);
        toast({
            variant: "destructive",
            title: "Error",
            description: "There was a problem deleting the client.",
        });
    }
  };

  const handleMarkAsCalled = async (customerId: string) => {
    try {
      const customerDoc = doc(db, 'customers', customerId);
      await updateDoc(customerDoc, { followUpCompleted: true });
      toast({
        title: 'Follow-up Marked as Called',
        description: 'The client follow-up has been marked as complete.',
      });
    } catch (error) {
      console.error('Error marking as called: ', error);
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'There was a problem updating the follow-up status.',
      });
    }
  };

  const handleAddSite = async () => {
    if (newSiteName.trim() === '') {
        toast({ variant: 'destructive', title: 'Error', description: 'Site name cannot be empty.' });
        return;
    }
    try {
        const docRef = await addDoc(collection(db, 'sites'), { name: newSiteName });
        toast({ title: 'Site Added', description: `${newSiteName} has been successfully added.` });
        setNewSiteName('');
        setIsSiteDialogOpen(false);
        setSelectedSite(docRef.id);
    } catch (error) {
        console.error('Error adding site: ', error);
        toast({ variant: 'destructive', title: 'Error', description: 'There was a problem adding the site.' });
    }
  };

  const handleDeleteSite = async () => {
      if (!selectedSite) return;

      try {
          const batch = writeBatch(db);

          const q = query(collection(db, 'customers'), where('siteId', '==', selectedSite));
          const customersSnapshot = await getDocs(q);
          customersSnapshot.forEach(customerDoc => {
              batch.delete(customerDoc.ref);
          });
          
          const siteDocRef = doc(db, 'sites', selectedSite);
          batch.delete(siteDocRef);

          await batch.commit();

          toast({ variant: 'destructive', title: 'Site Deleted', description: 'The site and all its clients have been successfully deleted.' });
          
          const remainingSites = sites.filter(s => s.id !== selectedSite);
          setSelectedSite(remainingSites.length > 0 ? remainingSites[0].id : '');
          setIsDeleteSiteAlertOpen(false);
      } catch (error) {
          console.error('Error deleting site and clients: ', error);
          toast({ variant: 'destructive', title: 'Error', description: 'There was a problem deleting the site.' });
      }
  };

  const handleExportCSV = () => {
    const headers = ['Name', 'Phone', 'WhatsApp No', 'Visited Date', 'Follow-up Date', 'Property Type', 'Unit No', 'Reference By', 'Status', 'Follow-up Completed'];
    const csvContent = [
      headers.join(','),
      ...customers.map(c => [
        `"${c.name || ''}"`,
        `"${c.phone || ''}"`,
        `"${c.whatsappNo || ''}"`,
        `"${c.visitedDate ? format(new Date(c.visitedDate), 'yyyy-MM-dd') : ''}"`,
        `"${c.followUpDate ? format(new Date(c.followUpDate), 'yyyy-MM-dd') : ''}"`,
        `"${c.propertyType || ''}"`,
        `"${c.unitNumber || ''}"`,
        `"${c.referenceBy || ''}"`,
        `"${c.isBooked ? 'Booked' : 'Prospective'}"`,
        `"${c.followUpCompleted ? 'Yes' : 'No'}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute("download", `client_report_${new Date().toISOString().split('T')[0]}.csv`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const callsMadeCount = customers.filter(c => c.followUpCompleted).length;
  const pendingCallsCount = customers.filter(c => {
    if (!c.followUpDate) return false;
    const followUpDate = startOfDay(new Date(c.followUpDate));
    return (isToday(followUpDate) || isPast(followUpDate)) && !c.followUpCompleted;
  }).length;
  
  const dashboardItems = [
    { title: 'Total Clients', value: customers.length, icon: <Users className="h-6 w-6 text-violet-400" /> },
    { title: 'Calls Made', value: callsMadeCount, icon: <Phone className="h-6 w-6 text-pink-400" /> },
    { title: 'Pending Calls', value: pendingCallsCount, icon: <Bell className="h-6 w-6 text-red-400" /> },
  ];

  return (
    <>
      <div className="min-h-screen bg-background text-foreground">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <header className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
            <div className="flex items-center gap-3">
              <ConstructionIcon />
              <h1 className="text-2xl font-bold tracking-tight text-center sm:text-left">Construction Client Manager</h1>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2">
               <Select value={selectedSite} onValueChange={setSelectedSite} disabled={sites.length === 0}>
                <SelectTrigger className="w-[220px] bg-card border-border">
                  <div className="flex items-center gap-2">
                    <Building className="h-4 w-4 text-muted-foreground"/> 
                    <SelectValue placeholder="Select a construction site" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  {sites.map(site => (
                    <SelectItem key={site.id} value={site.id}>{site.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button onClick={() => setIsSiteDialogOpen(true)} variant="outline" size="sm" className="h-10">Add Site</Button>
              {sites.length > 0 && (
                <Button onClick={() => setIsDeleteSiteAlertOpen(true)} variant="destructive" size="icon" className="h-10 w-10">
                    <Trash2 className="h-4 w-4" />
                </Button>
              )}
               <Button onClick={handleExportCSV} variant="outline" size="icon" className="h-10 w-10">
                <FileDown className="h-4 w-4" />
              </Button>
              <Button onClick={() => handleOpenCustomerDialog()} className="bg-[#00c6ab] hover:bg-[#00c6ab]/90 text-black font-bold">
                <Plus className="mr-2 h-4 w-4" />
                Add New Client
              </Button>
            </div>
          </header>

          <main>
             <section id="dashboard-overview" className="mb-8">
              <h2 className="text-xl font-semibold mb-4">Dashboard Overview</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {dashboardItems.map(item => (
                  <Card key={item.title} className="bg-card p-4 flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-gray-800">
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-3xl font-bold">{item.value}</p>
                      <p className="text-sm text-muted-foreground">{item.title}</p>
                    </div>
                  </Card>
                ))}
              </div>
            </section>
            
            <CustomerTable customers={customers} onDeleteCustomer={handleDeleteCustomer} onEditCustomer={handleOpenCustomerDialog} onMarkAsCalled={handleMarkAsCalled} loading={isLoading} />
          </main>
        </div>
      </div>
      
      <Dialog open={isCustomerDialogOpen} onOpenChange={(isOpen) => {
        setIsCustomerDialogOpen(isOpen);
        if (!isOpen) {
          setEditingCustomer(null);
        }
      }}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-card border-border">
          <DialogHeader>
            <DialogTitle className="text-2xl">{editingCustomer ? 'Edit Client' : 'Add New Client'}</DialogTitle>
            <DialogDescription>Fill in the details below. Click save when you're done.</DialogDescription>
          </DialogHeader>
          <CustomerForm onSave={handleSaveCustomer} customer={editingCustomer} siteId={selectedSite} />
        </DialogContent>
      </Dialog>

      <Dialog open={isSiteDialogOpen} onOpenChange={setIsSiteDialogOpen}>
        <DialogContent className="sm:max-w-md bg-card border-border">
            <DialogHeader>
                <DialogTitle>Add New Site</DialogTitle>
                <DialogDescription>Enter the name for the new construction site.</DialogDescription>
            </DialogHeader>
            <div className="py-4">
                <Label htmlFor="site-name">Site Name</Label>
                <Input id="site-name" value={newSiteName} onChange={(e) => setNewSiteName(e.target.value)} placeholder="e.g. Pinecrest Homes" />
            </div>
            <DialogFooter>
                <Button variant="outline" onClick={() => setIsSiteDialogOpen(false)}>Cancel</Button>
                <Button onClick={handleAddSite} className="bg-[#00c6ab] hover:bg-[#00c6ab]/90 text-black font-bold">Add Site</Button>
            </DialogFooter>
        </DialogContent>
      </Dialog>
      
      <AlertDialog open={isDeleteSiteAlertOpen} onOpenChange={setIsDeleteSiteAlertOpen}>
          <AlertDialogContent className="bg-card border-border">
              <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription>
                      This action cannot be undone. This will permanently delete the site <strong>{sites.find(s => s.id === selectedSite)?.name}</strong> and all associated clients.
                  </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                  <AlertDialogAction onClick={handleDeleteSite} className="bg-red-600 hover:bg-red-600/90">Delete</AlertDialogAction>
              </AlertDialogFooter>
          </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
