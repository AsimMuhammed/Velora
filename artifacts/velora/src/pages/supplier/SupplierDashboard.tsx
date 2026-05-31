import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGetDashboardAnalytics } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, ShoppingCart, Activity, Loader2, DollarSign, PackageSearch, MessageSquare } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function SupplierDashboard() {
  const { user } = useAuth();
  
  const { data: analytics, isLoading } = useGetDashboardAnalytics({
    query: {
      queryKey: ["dashboardAnalytics"],
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const kpis = [
    { label: "Total Orders", value: analytics?.totalOrders || 0, icon: ShoppingCart },
    { label: "Active RFQs", value: analytics?.activeRfqs || 0, icon: FileText },
    { label: "Pending Quotes", value: analytics?.pendingQuotations || 0, icon: Activity },
    { label: "Total Revenue", value: formatCurrency(analytics?.totalRevenue || 0), icon: DollarSign },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Supplier Dashboard</h1>
        <p className="text-muted-foreground mt-1">Welcome back, {user?.firstName}. Here is your sales performance.</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-5">
            <div className="flex justify-between items-start mb-4">
              <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                <kpi.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-3xl font-bold tracking-tight">{kpi.value}</div>
            <div className="text-xs text-muted-foreground uppercase tracking-widest mt-1 font-bold">
              {kpi.label}
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <Card className="lg:col-span-2 border-border/50">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
            <CardTitle className="text-xl font-bold">Recent Orders</CardTitle>
            <Link href="/supplier/orders">
              <Button variant="link" className="text-primary p-0">View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0">
            {analytics?.recentOrders && analytics.recentOrders.length > 0 ? (
              <div className="divide-y divide-border/50">
                {analytics.recentOrders.map((order: any) => (
                  <div key={order.id} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{order.orderNumber || `#${order.id}`}</span>
                      <span className="text-xs text-muted-foreground">{order.buyerName}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-bold text-sm">${order.total}</div>
                        <div className="text-[10px] text-muted-foreground uppercase">{new Date(order.createdAt).toLocaleDateString()}</div>
                      </div>
                      <Badge variant="outline" className="bg-primary/5 text-primary border-primary/20 capitalize">
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-12 text-center text-muted-foreground">
                <ShoppingCart className="w-12 h-12 mx-auto mb-4 opacity-20" />
                <p>No recent orders found</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-border/50">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-xl font-bold">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="p-5 space-y-3">
            <Link href="/supplier/rfqs">
              <Button variant="outline" className="w-full justify-start gap-3 h-12 border-border/50 hover:border-primary/50 hover:bg-primary/5">
                <FileText className="w-4 h-4 text-primary" />
                <span>Browse Open RFQs</span>
              </Button>
            </Link>
            <Link href="/supplier/quotations">
              <Button variant="outline" className="w-full justify-start gap-3 h-12 border-border/50 hover:border-primary/50 hover:bg-primary/5">
                <Activity className="w-4 h-4 text-primary" />
                <span>Submit Quotation</span>
              </Button>
            </Link>
            <Link href="/supplier/products">
              <Button variant="outline" className="w-full justify-start gap-3 h-12 border-border/50 hover:border-primary/50 hover:bg-primary/5">
                <PackageSearch className="w-4 h-4 text-primary" />
                <span>Manage Products</span>
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
