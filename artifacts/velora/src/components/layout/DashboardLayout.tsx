import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useLogout } from "@workspace/api-client-react";
import { Building2, LayoutDashboard, LogOut, PackageSearch, Users, MessageSquare, Bell, FileText, ShoppingCart, Activity, FileCheck, CircleDollarSign, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import logoSrc from "@assets/Velora_1780214210007.png";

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
      <aside className="fixed left-0 w-64 bg-[#0A0B0E] border-r border-border/50 flex flex-col h-screen z-20 hidden md:flex">
        <div className="h-16 flex items-center px-5 border-b border-border/50">
          <Link href="/" className="flex items-center gap-2">
            <img src={logoSrc} className="h-7" alt="VELORA" />
          </Link>
        </div>
        
        <nav className="flex-1 py-4 px-3 overflow-y-auto space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location === link.href || (location.startsWith(link.href) && link.href !== `/${user.role}`);
            
            return (
              <Link 
                key={link.href} 
                href={link.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                  isActive 
                    ? "bg-primary/10 text-primary font-medium border-l-2 border-primary -ml-[1px] pl-[13px]" 
                    : "text-muted-foreground hover:bg-secondary/50 hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-border/50">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-9 h-9 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center text-primary text-sm font-bold">
              {user.firstName[0]}{user.lastName[0]}
            </div>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-sm font-bold truncate">{user.firstName} {user.lastName}</span>
              <div className="flex">
                <span className="text-[10px] bg-secondary px-1.5 py-0.5 rounded text-muted-foreground uppercase tracking-wider font-bold capitalize">{user.role}</span>
              </div>
            </div>
          </div>
          <Button variant="ghost" size="sm" className="w-full justify-start gap-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 md:pl-64">
        {/* Mobile Topbar */}
        <header className="h-14 flex items-center justify-between px-4 border-b border-border/50 bg-background sticky top-0 z-30 md:hidden">
          <img src={logoSrc} className="h-6" alt="VELORA" />
          <Button variant="ghost" size="icon" onClick={handleLogout}>
            <LogOut className="w-4 h-4" />
          </Button>
        </header>
        
        <main className="flex-1 p-6 md:p-8 max-w-[1400px] mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
