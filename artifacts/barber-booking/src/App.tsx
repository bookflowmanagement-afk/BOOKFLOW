import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import LandingPage from "@/pages/landing";
import BookingPage from "@/pages/book/index";
import DashboardHome from "@/pages/dashboard/index";
import DashboardCalendar from "@/pages/dashboard/calendar";
import DashboardSchedule from "@/pages/dashboard/schedule";
import DashboardAnalytics from "@/pages/dashboard/analytics";
import DashboardServices from "@/pages/dashboard/services";
import DashboardMarketing from "@/pages/dashboard/marketing";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/book" component={BookingPage} />
      
      {/* Dashboard Routes */}
      <Route path="/dashboard" component={DashboardHome} />
      <Route path="/dashboard/calendar" component={DashboardCalendar} />
      <Route path="/dashboard/schedule" component={DashboardSchedule} />
      <Route path="/dashboard/analytics" component={DashboardAnalytics} />
      <Route path="/dashboard/services" component={DashboardServices} />
      <Route path="/dashboard/marketing" component={DashboardMarketing} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <div className="dark bg-background min-h-screen text-foreground font-sans">
            <Router />
          </div>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
