import React, { useState } from "react";
import DashboardLayout from "@/components/layout";
import { Calendar } from "@/components/ui/calendar";

export default function DashboardCalendar() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <DashboardLayout title="Calendar">
      <div className="flex gap-8">
        <div className="w-80">
          <Calendar
            mode="single"
            selected={date}
            onSelect={setDate}
            className="rounded-md border border-border bg-card p-3"
          />
        </div>
        <div className="flex-1 bg-card border border-border rounded-md p-6">
          <h3 className="text-lg font-medium mb-4">
            Appointments for {date?.toLocaleDateString()}
          </h3>
          <div className="text-center text-muted-foreground py-12">
            Select a date to view appointments.
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
