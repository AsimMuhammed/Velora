import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useLogout } from "@workspace/api-client-react";
import { Building2, LayoutDashboard, LogOut, PackageSearch, Users, MessageSquare, Bell, FileText, ShoppingCart, Activity, FileCheck, CircleDollarSign } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  const { user, logout } = useAuth();
  const [location] = useLocation();
  const logoutMutation = useLogout();

  if (!user) return null;

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSettled: () => {
        logout();
      }
    });
  };

  const navItems = {
    buyer: [
      { href: "/buyer", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/buyer/marketplace", icon: PackageSearch, label: "Marketplace" },
      { href: "/buyer/suppliers", icon: Users, label: "Suppliers" },
      { href: "/buyer/rfqs", icon: FileText, label: "My RFQs" },
      { href: "/buyer/orders", icon: ShoppingCart, label: "Orders" },
      { href: "/buyer/invoices", icon: FileCheck, label: "Invoices" },
      { href: "/buyer/messages", icon: MessageSquare, label: "Messages" },
      { href: "/buyer/notifications", icon: Bell, label: "Notifications" },
    ],
    supplier: [
      { href: "/supplier", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/supplier/rfqs", icon: FileText, label: "Open RFQs" },
      { href: "/supplier/quotations", icon: FileCheck, label: "Quotations" },
      { href: "/supplier/orders", icon: ShoppingCart, label: "Orders" },
      { href: "/supplier/products", icon: PackageSearch, label: "Products" },
      { href: "/supplier/invoices", icon: CircleDollarSign, label: "Invoices" },
      { href: "/supplier/messages", icon: MessageSquare, label: "Messages" },
      { href: "/supplier/analytics", icon: Activity, label: "Analytics" },
      { href: "/supplier/company", icon: Building2, label: "Company Profile" },
    ],
    merchant: [
      { href: "/merchant", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/merchant/products", icon: PackageSearch, label: "Products" },
      { href: "/merchant/orders", icon: ShoppingCart, label: "Orders" },
      { href: "/merchant/invoices", icon: FileCheck, label: "Invoices" },
      { href: "/merchant/messages", icon: MessageSquare, label: "Messages" },
      { href: "/merchant/analytics", icon: Activity, label: "Analytics" },
    ],
    admin: [
      { href: "/admin", icon: LayoutDashboard, label: "Dashboard" },
      { href: "/admin/users", icon: Users, label: "Users" },
      { href: "/admin/companies", icon: Building2, label: "Companies" },
      { href: "/admin/products", icon: PackageSearch, label: "Products" },
      { href: "/admin/orders", icon: ShoppingCart, label: "Orders" },
      { href: "/admin/rfqs", icon: FileText, label: "RFQs" },
      { href: "/admin/analytics", icon: Activity, label: "Analytics" },
      { href: "/admin/audit-logs", icon: FileCheck, label: "Audit Logs" },
    ]
  };

  const links = navItems[user.role as keyof typeof navItems] || [];

  return (
    <div className="flex min-h-screen bg-background text-foreground dark">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card flex flex-col hidden md:flex">
        <div className="h-16 flex items-center px-6 border-b border-border">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-xl font-bold tracking-tight text-primary">VELORA</span>
          </Link>
        </div>
        
        <div className="p-4 flex-1 overflow-y-auto space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location === link.href || (location.startsWith(link.href) && link.href !== `/${user.role}`);
            
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2 rounded-md transition-colors ${
                  isActive 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-sm font-medium">
              {user.firstName[0]}{user.lastName[0]}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-medium truncate">{user.firstName} {user.lastName}</span>
              <span className="text-xs text-muted-foreground capitalize">{user.role}</span>
            </div>
          </div>
          <Button variant="outline" className="w-full justify-start gap-2" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-10 flex items-center justify-end px-6 md:hidden">
          <Link href="/" className="mr-auto font-bold text-primary">VELORA</Link>
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </header>
        
        <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full">
          {children}
        </div>
      </main>
    </div>
  );
}
