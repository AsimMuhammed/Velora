import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { DashboardLayout } from "@/components/layout/DashboardLayout";

// Pages
import LandingPage from "@/pages/public/LandingPage";
import LoginPage from "@/pages/auth/LoginPage";
import RegisterPage from "@/pages/auth/RegisterPage";
import NotFound from "@/pages/not-found";

// Buyer
import BuyerDashboard from "@/pages/buyer/BuyerDashboard";
import BuyerMarketplace from "@/pages/buyer/BuyerMarketplace";
import BuyerSuppliers from "@/pages/buyer/BuyerSuppliers";
import BuyerRfqs from "@/pages/buyer/BuyerRfqs";
import BuyerOrders from "@/pages/buyer/BuyerOrders";
import BuyerInvoices from "@/pages/buyer/BuyerInvoices";

// Supplier
import SupplierDashboard from "@/pages/supplier/SupplierDashboard";

// Merchant
import MerchantDashboard from "@/pages/merchant/MerchantDashboard";

// Admin
import AdminDashboard from "@/pages/admin/AdminDashboard";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, role }: { component: React.ComponentType, role: string }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center bg-background text-primary">Loading VELORA...</div>;
  }

  if (!user) {
    setLocation("/login");
    return null;
  }

  if (user.role !== role) {
    setLocation(`/${user.role}`);
    return null;
  }

  return (
    <DashboardLayout>
      <Component />
    </DashboardLayout>
  );
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />

      {/* Buyer Routes */}
      <Route path="/buyer" component={() => <ProtectedRoute component={BuyerDashboard} role="buyer" />} />
      <Route path="/buyer/marketplace" component={() => <ProtectedRoute component={BuyerMarketplace} role="buyer" />} />
      <Route path="/buyer/suppliers" component={() => <ProtectedRoute component={BuyerSuppliers} role="buyer" />} />
      <Route path="/buyer/rfqs" component={() => <ProtectedRoute component={BuyerRfqs} role="buyer" />} />
      <Route path="/buyer/orders" component={() => <ProtectedRoute component={BuyerOrders} role="buyer" />} />
      <Route path="/buyer/invoices" component={() => <ProtectedRoute component={BuyerInvoices} role="buyer" />} />
      <Route path="/buyer/messages" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Messages coming soon</div>} role="buyer" />} />
      <Route path="/buyer/notifications" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Notifications coming soon</div>} role="buyer" />} />
      <Route path="/buyer/saved-suppliers" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Saved Suppliers coming soon</div>} role="buyer" />} />
      <Route path="/buyer/rfqs/new" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">New RFQ coming soon</div>} role="buyer" />} />
      <Route path="/buyer/rfqs/:id" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">RFQ Detail coming soon</div>} role="buyer" />} />
      <Route path="/buyer/orders/:id" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Order Detail coming soon</div>} role="buyer" />} />
      
      {/* Supplier Routes */}
      <Route path="/supplier" component={() => <ProtectedRoute component={SupplierDashboard} role="supplier" />} />
      <Route path="/supplier/rfqs" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Supplier RFQs coming soon</div>} role="supplier" />} />
      <Route path="/supplier/quotations" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Quotations coming soon</div>} role="supplier" />} />
      <Route path="/supplier/orders" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Orders coming soon</div>} role="supplier" />} />
      <Route path="/supplier/products" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Products coming soon</div>} role="supplier" />} />
      <Route path="/supplier/invoices" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Invoices coming soon</div>} role="supplier" />} />
      <Route path="/supplier/messages" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Messages coming soon</div>} role="supplier" />} />
      <Route path="/supplier/analytics" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Analytics coming soon</div>} role="supplier" />} />
      <Route path="/supplier/company" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Company coming soon</div>} role="supplier" />} />

      {/* Merchant Routes */}
      <Route path="/merchant" component={() => <ProtectedRoute component={MerchantDashboard} role="merchant" />} />
      <Route path="/merchant/products" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Products coming soon</div>} role="merchant" />} />
      <Route path="/merchant/orders" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Orders coming soon</div>} role="merchant" />} />
      <Route path="/merchant/invoices" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Invoices coming soon</div>} role="merchant" />} />
      <Route path="/merchant/messages" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Messages coming soon</div>} role="merchant" />} />
      <Route path="/merchant/analytics" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Analytics coming soon</div>} role="merchant" />} />

      {/* Admin Routes */}
      <Route path="/admin" component={() => <ProtectedRoute component={AdminDashboard} role="admin" />} />
      <Route path="/admin/users" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Users coming soon</div>} role="admin" />} />
      <Route path="/admin/companies" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Companies coming soon</div>} role="admin" />} />
      <Route path="/admin/products" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Products coming soon</div>} role="admin" />} />
      <Route path="/admin/orders" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Orders coming soon</div>} role="admin" />} />
      <Route path="/admin/rfqs" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">RFQs coming soon</div>} role="admin" />} />
      <Route path="/admin/subscriptions" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Subscriptions coming soon</div>} role="admin" />} />
      <Route path="/admin/analytics" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Analytics coming soon</div>} role="admin" />} />
      <Route path="/admin/audit-logs" component={() => <ProtectedRoute component={() => <div className="text-center py-20 text-muted-foreground">Audit Logs coming soon</div>} role="admin" />} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <AuthProvider>
            <Router />
          </AuthProvider>
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
