import React from "react";
import DashboardLayout from "@/components/layout";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { useGetAnalyticsSummary } from "@workspace/api-client-react";

export default function DashboardHome() {
  const { data: summary, isLoading } = useGetAnalyticsSummary({ barberId: 1 });

  return (
    <DashboardLayout title="Overview">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Revenue</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">
              ${summary?.totalRevenue || 0}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {summary?.totalBookings || 0}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">New Customers</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-foreground">
              {summary?.newCustomers || 0}
            </div>
          </CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">No-show Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive">
              {summary?.noShowRate || 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      <h3 className="text-xl font-semibold mb-4">Today's Appointments</h3>
      <Card className="border-border">
        <CardContent className="p-0">
          <div className="p-8 text-center text-muted-foreground">
            {isLoading ? "Loading..." : "No appointments scheduled for today."}
          </div>
        </CardContent>
      </Card>
    </DashboardLayout>
  );
}
