import React from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGetAdminStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building2, ShoppingCart, DollarSign, Activity, FileText, Loader2, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function AdminDashboard() {
  const { user } = useAuth();
  
  const { data: stats, isLoading } = useGetAdminStats();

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
    { label: "Total Users", value: stats?.totalUsers || 0, icon: Users },
    { label: "Total Buyers", value: stats?.totalBuyers || 0, icon: Users },
    { label: "Total Suppliers", value: stats?.totalSuppliers || 0, icon: Building2 },
    { label: "Total Orders", value: stats?.totalOrders || 0, icon: ShoppingCart },
    { label: "Total Revenue", value: formatCurrency(stats?.totalRevenue || 0), icon: DollarSign },
    { label: "Active Subscriptions", value: stats?.activeSubscriptions || 0, icon: Activity },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Platform-wide overview and management.</p>
      </div>

      {stats?.pendingVerifications && stats.pendingVerifications > 0 && (
        <Alert variant="destructive" className="bg-destructive/10 border-destructive/20 text-destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle className="font-bold">Pending Verifications</AlertTitle>
          <AlertDescription>
            There are {stats.pendingVerifications} companies waiting for verification.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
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

      <Card className="border-border/50">
        <CardHeader className="border-b border-border/50 pb-4">
          <CardTitle className="text-xl font-bold">Recent Users</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-border/50 text-xs text-muted-foreground uppercase tracking-widest font-bold">
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Join Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {stats?.recentUsers?.map((user: any) => (
                  <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="text-sm font-bold">{user.email}</div>
                      <div className="text-xs text-muted-foreground">{user.firstName} {user.lastName}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="capitalize border-primary/20 bg-primary/5 text-primary">
                        {user.role}
                      </Badge>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="capitalize border-success/20 bg-success/5 text-success">
                        {user.status || 'Active'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-muted-foreground">
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {(!stats?.recentUsers || stats.recentUsers.length === 0) && (
            <div className="p-12 text-center text-muted-foreground">
              No recent users found.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
