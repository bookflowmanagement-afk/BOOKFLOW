import React from "react";
import { Link } from "wouter";
import config from "@/config";

export default function DashboardLayout({ children, title }: { children: React.ReactNode, title: string }) {
  return (
    <div className="min-h-screen flex bg-background">
      <aside className="w-64 border-r border-border bg-card flex flex-col hidden md:flex">
        <div className="p-6 border-b border-border">
          <h1 className="text-xl font-serif text-primary">{config.shopName}</h1>
          <p className="text-xs text-muted-foreground uppercase tracking-wider mt-1">Dashboard</p>
        </div>
        <nav className="flex-1 p-4 flex flex-col gap-2">
          <Link href="/dashboard" className="px-4 py-2 rounded-md hover:bg-accent/10 hover:text-primary transition-colors">Home</Link>
          <Link href="/dashboard/calendar" className="px-4 py-2 rounded-md hover:bg-accent/10 hover:text-primary transition-colors">Calendar</Link>
          <Link href="/dashboard/schedule" className="px-4 py-2 rounded-md hover:bg-accent/10 hover:text-primary transition-colors">Schedule</Link>
          <Link href="/dashboard/services" className="px-4 py-2 rounded-md hover:bg-accent/10 hover:text-primary transition-colors">Services</Link>
          <Link href="/dashboard/analytics" className="px-4 py-2 rounded-md hover:bg-accent/10 hover:text-primary transition-colors">Analytics</Link>
          <Link href="/dashboard/marketing" className="px-4 py-2 rounded-md hover:bg-accent/10 hover:text-primary transition-colors">Marketing</Link>
        </nav>
      </aside>
      <main className="flex-1 flex flex-col">
        <header className="h-16 border-b border-border flex items-center px-8 bg-card/50">
          <h2 className="text-xl font-semibold">{title}</h2>
        </header>
        <div className="p-8 flex-1 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
