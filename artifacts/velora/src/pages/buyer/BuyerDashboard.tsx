import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGetDashboardAnalytics } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, ShoppingCart, Activity, Loader2, DollarSign, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function BuyerDashboard() {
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

  const getTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const kpis = [
    { label: "Total Orders", value: analytics?.totalOrders || 0, icon: ShoppingCart, trend: "+12%" },
    { label: "Active RFQs", value: analytics?.activeRfqs || 0, icon: FileText, trend: "+5%" },
    { label: "Pending Quotes", value: analytics?.pendingQuotations || 0, icon: Activity, trend: "-2%" },
    { label: "Total Revenue", value: formatCurrency(analytics?.totalRevenue || 0), icon: DollarSign, trend: "+18%" },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">
          {getTimeGreeting()}, {user?.firstName}
        </h1>
        <p className="text-muted-foreground mt-1">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <div key={i} className="bg-card border border-border rounded-xl p-5">
            <div className="flex justify-between items-start mb-4">
              <div className="rounded-lg bg-primary/10 p-2.5 text-primary">
                <kpi.icon className="w-5 h-5" />
              </div>
              <span className={`text-xs font-medium ${kpi.trend.startsWith('+') ? 'text-success' : 'text-destructive'}`}>
                {kpi.trend}
              </span>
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
            <Link href="/buyer/orders">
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
                      <span className="text-xs text-muted-foreground">{order.supplierName}</span>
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
            <Link href="/buyer/rfqs/new">
              <Button variant="outline" className="w-full justify-start gap-3 h-12 border-border/50 hover:border-primary/50 hover:bg-primary/5">
                <FileText className="w-4 h-4 text-primary" />
                <span>New RFQ Request</span>
              </Button>
            </Link>
            <Link href="/buyer/marketplace">
              <Button variant="outline" className="w-full justify-start gap-3 h-12 border-border/50 hover:border-primary/50 hover:bg-primary/5">
                <ShoppingCart className="w-4 h-4 text-primary" />
                <span>Browse Marketplace</span>
              </Button>
            </Link>
            <Link href="/buyer/suppliers">
              <Button variant="outline" className="w-full justify-start gap-3 h-12 border-border/50 hover:border-primary/50 hover:bg-primary/5">
                <Activity className="w-4 h-4 text-primary" />
                <span>Find Suppliers</span>
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      {analytics?.recentActivity && analytics.recentActivity.length > 0 && (
        <Card className="border-border/50">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle className="text-xl font-bold">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="p-6 space-y-6">
              {analytics.recentActivity.map((activity: any) => (
                <div key={activity.id} className="flex gap-4 relative">
                  <div className="w-2 h-2 rounded-full bg-primary mt-1.5 z-10 outline outline-4 outline-background shrink-0" />
                  <div className="absolute left-[3px] top-3 bottom-[-24px] w-[2px] bg-border last:hidden" />
                  <div className="space-y-1">
                    <p className="text-sm font-medium">{activity.description}</p>
                    <p className="text-xs text-muted-foreground">{new Date(activity.createdAt).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
