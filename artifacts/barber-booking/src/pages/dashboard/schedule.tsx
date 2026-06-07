import React from "react";
import DashboardLayout from "@/components/layout";

export default function DashboardSchedule() {
  return (
    <DashboardLayout title="Schedule">
      <div className="max-w-2xl bg-card border border-border rounded-md p-6">
        <p className="text-muted-foreground mb-4">Manage your weekly working hours.</p>
        <div className="space-y-4">
          {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map(day => (
            <div key={day} className="flex items-center justify-between py-3 border-b border-border last:border-0">
              <span className="font-medium w-32">{day}</span>
              <div className="flex items-center gap-4">
                <span className="text-sm bg-background px-3 py-1 rounded border border-border">09:00</span>
                <span className="text-muted-foreground">to</span>
                <span className="text-sm bg-background px-3 py-1 rounded border border-border">17:00</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
