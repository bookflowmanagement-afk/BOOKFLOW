import React, { useState } from "react";
import DashboardLayout from "@/components/layout";
import { useListServices, useCreateService, useUpdateService, useDeleteService, getListServicesQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export default function DashboardServices() {
  const { data: services, isLoading } = useListServices();
  const [isOpen, setIsOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const queryClient = useQueryClient();
  const createService = useCreateService();
  const updateService = useUpdateService();
  const deleteService = useDeleteService();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    duration: "",
    category: "Hair",
    isActive: true
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formData.name,
      description: formData.description,
      price: Number(formData.price),
      duration: Number(formData.duration),
      category: formData.category,
      isActive: formData.isActive
    };

    if (editingId) {
      await updateService.mutateAsync({ id: editingId, data: payload });
    } else {
      await createService.mutateAsync({ data: payload });
    }
    
    queryClient.invalidateQueries({ queryKey: getListServicesQueryKey() });
    setIsOpen(false);
    resetForm();
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this service?")) {
      await deleteService.mutateAsync({ id });
      queryClient.invalidateQueries({ queryKey: getListServicesQueryKey() });
    }
  };

  const resetForm = () => {
    setFormData({ name: "", description: "", price: "", duration: "", category: "Hair", isActive: true });
    setEditingId(null);
  };

  const openEdit = (service: any) => {
    setFormData({
      name: service.name,
      description: service.description || "",
      price: service.price.toString(),
      duration: service.duration.toString(),
      category: service.category,
      isActive: service.isActive
    });
    setEditingId(service.id);
    setIsOpen(true);
  };

  return (
    <DashboardLayout title="Services">
      <div className="flex justify-between items-center mb-6">
        <p className="text-muted-foreground">Manage your service catalog, prices, and durations.</p>
        <Dialog open={isOpen} onOpenChange={(open) => { setIsOpen(open); if(!open) resetForm(); }}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Add Service</Button>
          </DialogTrigger>
          <DialogContent className="bg-card border-border text-foreground">
            <DialogHeader>
              <DialogTitle>{editingId ? 'Edit Service' : 'New Service'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSave} className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Name</label>
                <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="bg-background border-border" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Price ($)</label>
                  <Input type="number" required min="0" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="bg-background border-border" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Duration (mins)</label>
                  <Input type="number" required min="5" step="5" value={formData.duration} onChange={e => setFormData({...formData, duration: e.target.value})} className="bg-background border-border" />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <Input required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="bg-background border-border" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Description (optional)</label>
                <Textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="bg-background border-border" />
              </div>
              <Button type="submit" className="w-full bg-primary text-primary-foreground mt-4" disabled={createService.isPending || updateService.isPending}>
                {createService.isPending || updateService.isPending ? 'Saving...' : 'Save Service'}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
      
      <div className="bg-card border border-border rounded-md divide-y divide-border">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading services...</div>
        ) : services?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">No services found. Add one to get started.</div>
        ) : (
          services?.map(service => (
            <div key={service.id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-white/5 transition-colors">
              <div>
                <h4 className="font-medium text-lg flex items-center gap-2">
                  {service.name}
                  {!service.isActive && <span className="text-xs bg-muted px-2 py-0.5 rounded text-muted-foreground">Inactive</span>}
                </h4>
                <p className="text-sm text-muted-foreground mt-1">{service.duration} mins • {service.category}</p>
                {service.description && <p className="text-sm text-muted-foreground/80 mt-2 max-w-xl">{service.description}</p>}
              </div>
              <div className="flex items-center gap-6 w-full md:w-auto justify-between md:justify-end">
                <span className="font-bold text-xl text-primary">${service.price}</span>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(service)} className="border-border hover:bg-accent/10">Edit</Button>
                  <Button variant="destructive" size="sm" onClick={() => handleDelete(service.id)}>Delete</Button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </DashboardLayout>
  );
}
