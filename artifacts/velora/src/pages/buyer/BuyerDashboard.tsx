import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGetDashboardAnalytics } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, ShoppingCart, Users, Activity, Loader2, ArrowUpRight } from "lucide-react";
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

  const stats = [
    { title: "Total Orders", value: analytics?.totalOrders || 0, icon: ShoppingCart, link: "/buyer/orders" },
    { title: "Active RFQs", value: analytics?.activeRfqs || 0, icon: FileText, link: "/buyer/rfqs" },
    { title: "Pending Quotations", value: analytics?.pendingQuotations || 0, icon: Activity, link: "/buyer/rfqs" },
    { title: "Saved Suppliers", value: 12, icon: Users, link: "/buyer/saved-suppliers" }, // Mock data as it's not in standard analytics
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome back, <span className="text-foreground font-medium">{user?.firstName} {user?.lastName}</span>. Here's your procurement overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <Card key={i} className="bg-card">
              <CardContent className="p-6 flex flex-col justify-between h-full">
                <div className="flex justify-between items-start mb-4">
                  <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center text-primary">
                    <Icon className="w-5 h-5" />
                  </div>
                  <Link href={stat.link}>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary">
                      <ArrowUpRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
                <div>
                  <div className="text-3xl font-bold tracking-tight mb-1">{stat.value}</div>
                  <div className="text-sm font-medium text-muted-foreground uppercase tracking-wider">{stat.title}</div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="col-span-1 lg:col-span-2 flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/50 pb-4">
            <CardTitle>Recent Orders</CardTitle>
            <Link href="/buyer/orders">
              <Button variant="ghost" className="text-sm">View All</Button>
            </Link>
          </CardHeader>
          <CardContent className="p-0 flex-1">
            {analytics?.recentOrders && analytics.recentOrders.length > 0 ? (
              <div className="divide-y divide-border/50">
                {analytics.recentOrders.map((order: any) => (
                  <div key={order.id} className="p-4 flex items-center justify-between hover:bg-muted/50 transition-colors">
                    <div>
                      <div className="font-medium text-sm mb-1">{order.orderNumber || `#${order.id}`}</div>
                      <div className="text-xs text-muted-foreground">{order.supplierName}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-sm mb-1">{order.currency} {order.total}</div>
                      <Badge variant="outline" className="text-[10px] h-5 px-1.5">{order.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                <ShoppingCart className="w-8 h-8 mb-3 opacity-20" />
                <p>No recent orders found</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="flex flex-col">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle>Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="p-0 flex-1">
            {analytics?.recentActivity && analytics.recentActivity.length > 0 ? (
              <div className="p-4 space-y-6">
                {analytics.recentActivity.map((activity: any) => (
                  <div key={activity.id} className="flex gap-4 relative">
                    <div className="w-2 h-2 rounded-full bg-primary mt-1.5 z-10 outline outline-4 outline-card shrink-0" />
                    <div className="absolute left-[3px] top-3 bottom-[-24px] w-[2px] bg-border last:hidden" />
                    <div className="space-y-1">
                      <p className="text-sm">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">{new Date(activity.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center text-muted-foreground flex flex-col items-center justify-center h-full">
                <Activity className="w-8 h-8 mb-3 opacity-20" />
                <p>No recent activity</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
