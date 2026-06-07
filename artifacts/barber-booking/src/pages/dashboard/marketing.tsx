import React, { useState } from "react";
import DashboardLayout from "@/components/layout";
import { useGetInactiveCustomers, useSendMarketingReminder } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";

export default function DashboardMarketing() {
  const barberId = 1;
  const [weeks, setWeeks] = useState(4);
  const [message, setMessage] = useState("We haven't seen you in a while! Time for a fresh cut. Book your next appointment today.");
  const [selectedEmails, setSelectedEmails] = useState<Set<string>>(new Set());
  
  const { data: customers, isLoading } = useGetInactiveCustomers({ barberId, weeksInactive: weeks });
  const sendMarketing = useSendMarketingReminder();
  const { toast } = useToast();

  const handleSelectAll = (checked: boolean) => {
    if (checked && customers) {
      const allEmails = customers.filter(c => c.customerEmail).map(c => c.customerEmail as string);
      setSelectedEmails(new Set(allEmails));
    } else {
      setSelectedEmails(new Set());
    }
  };

  const handleSelectOne = (email: string, checked: boolean) => {
    const newSet = new Set(selectedEmails);
    if (checked) newSet.add(email);
    else newSet.delete(email);
    setSelectedEmails(newSet);
  };

  const handleSend = async () => {
    if (selectedEmails.size === 0) {
      toast({ title: "Error", description: "Select at least one customer", variant: "destructive" });
      return;
    }
    
    try {
      await sendMarketing.mutateAsync({
        data: {
          customerEmails: Array.from(selectedEmails),
          message,
          barberId
        }
      });
      toast({ title: "Success", description: `Campaign sent to ${selectedEmails.size} customers` });
      setSelectedEmails(new Set());
    } catch (e) {
      toast({ title: "Error", description: "Failed to send campaign", variant: "destructive" });
    }
  };

  const validCustomers = customers?.filter(c => c.customerEmail) || [];

  return (
    <DashboardLayout title="Marketing">
      <div className="max-w-4xl">
        <p className="text-muted-foreground mb-8 text-lg">Re-engage customers who haven't booked recently.</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-card border border-border rounded-lg p-6 flex flex-col">
            <h3 className="font-semibold text-lg mb-4">Campaign Message</h3>
            <Textarea 
              className="w-full bg-background border-border rounded-md p-4 text-base flex-1 mb-4 resize-none"
              placeholder="Your message here..."
              value={message}
              onChange={e => setMessage(e.target.value)}
            />
            <Button 
              className="w-full bg-primary text-primary-foreground font-semibold py-6 text-lg"
              onClick={handleSend}
              disabled={selectedEmails.size === 0 || sendMarketing.isPending}
            >
              {sendMarketing.isPending ? 'Sending...' : `Send to ${selectedEmails.size} Customers`}
            </Button>
          </div>

          <div className="bg-card border border-border rounded-lg flex flex-col overflow-hidden">
            <div className="p-4 border-b border-border bg-muted/20 flex justify-between items-center">
              <h3 className="font-semibold">Target Audience</h3>
              <select 
                className="bg-background border border-border rounded px-3 py-1 text-sm"
                value={weeks}
                onChange={e => setWeeks(Number(e.target.value))}
              >
                <option value={4}>4+ weeks inactive</option>
                <option value={8}>8+ weeks inactive</option>
                <option value={12}>12+ weeks inactive</option>
              </select>
            </div>
            
            <div className="p-4 border-b border-border flex items-center gap-3 bg-card">
              <Checkbox 
                id="select-all" 
                checked={validCustomers.length > 0 && selectedEmails.size === validCustomers.length}
                onCheckedChange={handleSelectAll}
                className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
              />
              <label htmlFor="select-all" className="text-sm font-medium cursor-pointer">
                Select All ({validCustomers.length})
              </label>
            </div>

            <div className="flex-1 overflow-auto p-0">
              {isLoading ? (
                <div className="p-8 text-center text-muted-foreground">Loading customers...</div>
              ) : validCustomers.length === 0 ? (
                <div className="p-8 text-center text-muted-foreground">No inactive customers found with emails in this period.</div>
              ) : (
                <div className="divide-y divide-border">
                  {validCustomers.map(customer => (
                    <div key={customer.customerEmail} className="p-4 flex items-center gap-4 hover:bg-white/5 transition-colors">
                      <Checkbox 
                        id={`cust-${customer.customerEmail}`}
                        checked={selectedEmails.has(customer.customerEmail!)}
                        onCheckedChange={(c) => handleSelectOne(customer.customerEmail!, c as boolean)}
                        className="border-border data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <label htmlFor={`cust-${customer.customerEmail}`} className="flex-1 cursor-pointer">
                        <div className="font-medium">{customer.customerName}</div>
                        <div className="text-sm text-muted-foreground">{customer.customerEmail} • Last visit: {new Date(customer.lastBookingDate).toLocaleDateString()}</div>
                      </label>
                      <div className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                        {customer.weeksSinceLastVisit}w ago
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
