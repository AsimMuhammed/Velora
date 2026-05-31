import React from "react";
import { useListOrders } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, ShoppingCart, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function BuyerOrders() {
  const { data: ordersData, isLoading } = useListOrders();

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'draft': return 'bg-muted text-muted-foreground border-border';
      case 'pending': return 'bg-warning/10 text-warning border-warning/20';
      case 'approved': return 'bg-primary/10 text-primary border-primary/20';
      case 'in_progress': return 'bg-accent/10 text-accent border-accent/20';
      case 'delivered': return 'bg-success/10 text-success border-success/20';
      case 'cancelled': return 'bg-destructive/10 text-destructive border-destructive/20';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Purchase Orders</h1>
        <p className="text-muted-foreground mt-2">Track and manage your procurement orders.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : ordersData?.data.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-lg border border-border border-dashed">
          <ShoppingCart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">No orders found</h3>
          <p className="text-muted-foreground mt-1 mb-6">You haven't placed any orders yet.</p>
          <Link href="/buyer/marketplace">
            <Button>Browse Marketplace</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {ordersData?.data.map((order) => (
            <Card key={order.id} className="hover:border-primary/50 transition-colors">
              <CardContent className="p-6 flex flex-col md:flex-row gap-6 md:items-center justify-between">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-muted-foreground">{order.orderNumber || `#${order.id}`}</span>
                    <Badge variant="outline" className={getStatusColor(order.status)}>
                      {order.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight">{order.supplierName}</h3>
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-foreground">Date:</span> {new Date(order.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                </div>
                
                <div className="flex flex-col md:items-end justify-between gap-4 md:pl-6 md:border-l border-border/50 shrink-0">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-foreground">{order.currency} {order.total}</div>
                    <div className="text-xs text-muted-foreground tracking-wider font-medium">{order.items?.length || 0} items</div>
                  </div>
                  <Link href={`/buyer/orders/${order.id}`}>
                    <Button variant="outline" className="w-full md:w-auto gap-2">
                      View Order <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
