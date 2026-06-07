import React, { useState } from "react";
import DashboardLayout from "@/components/layout";
import { useGetAnalyticsSummary, useGetRevenueChart, useGetTopServices } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from "recharts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function DashboardAnalytics() {
  const [period, setPeriod] = useState("30d");
  const barberId = 1;
  
  const { data: summary, isLoading: loadingSummary } = useGetAnalyticsSummary({ barberId, period });
  const { data: revenueData, isLoading: loadingRevenue } = useGetRevenueChart({ barberId, period });
  const { data: topServices, isLoading: loadingTopServices } = useGetTopServices({ barberId, period });

  return (
    <DashboardLayout title="Analytics">
      <div className="flex justify-between items-center mb-8">
        <p className="text-muted-foreground">Track your business performance.</p>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-40 border-border bg-card">
            <SelectValue placeholder="Select period" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7d">Last 7 Days</SelectItem>
            <SelectItem value="30d">Last 30 Days</SelectItem>
            <SelectItem value="90d">Last 90 Days</SelectItem>
            <SelectItem value="all">All Time</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="bg-card border-border">
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Revenue</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-primary">${summary?.totalRevenue || 0}</div></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Bookings</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-foreground">{summary?.totalBookings || 0}</div></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">Avg Value</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-foreground">${summary?.averageBookingValue || 0}</div></CardContent>
        </Card>
        <Card className="bg-card border-border">
          <CardHeader className="pb-2"><CardTitle className="text-sm text-muted-foreground uppercase tracking-wider">No-shows</CardTitle></CardHeader>
          <CardContent><div className="text-3xl font-bold text-destructive">{summary?.noShowRate || 0}%</div></CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Revenue Over Time</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            {loadingRevenue ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">Loading chart...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={revenueData || []}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                  <XAxis dataKey="date" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#666" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                    itemStyle={{ color: '#eab308' }}
                  />
                  <Line type="monotone" dataKey="revenue" stroke="#eab308" strokeWidth={3} dot={{ fill: '#eab308', strokeWidth: 2, r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Top Services</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
             {loadingTopServices ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">Loading services...</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topServices || []} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#333" horizontal={true} vertical={false} />
                  <XAxis type="number" stroke="#666" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis dataKey="serviceName" type="category" stroke="#ccc" fontSize={12} tickLine={false} axisLine={false} width={100} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #333' }}
                    itemStyle={{ color: '#eab308' }}
                    cursor={{ fill: 'rgba(255, 255, 255, 0.05)' }}
                  />
                  <Bar dataKey="revenue" fill="#eab308" radius={[0, 4, 4, 0]} barSize={24} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
