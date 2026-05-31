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
      case 'pending': return 'bg-primary/10 text-primary border-primary/20';
      case 'approved': return 'bg-accent/10 text-accent border-accent/20';
      case 'in_progress': return 'bg-accent/10 text-accent border-accent/20';
      case 'delivered': return 'bg-success/10 text-success border-success/20';
      case 'cancelled': return 'bg-destructive/10 text-destructive border-destructive/20';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Purchase Orders</h1>
        <p className="text-muted-foreground mt-1">Track and manage your procurement lifecycle.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : ordersData?.data.length === 0 ? (
        <div className="text-center py-32 bg-card rounded-2xl border border-border/50 border-dashed">
          <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h3 className="text-xl font-bold">No orders found</h3>
          <p className="text-muted-foreground mt-2 mb-8">You haven't placed any orders yet.</p>
          <Link href="/buyer/marketplace">
            <Button className="bg-primary text-primary-foreground font-bold h-11 px-8">
              Browse Marketplace
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {ordersData?.data.map((order) => (
            <Card key={order.id} className="bg-card border-border/50 rounded-xl hover:border-primary/30 transition-all group overflow-hidden">
              <CardContent className="p-0 flex flex-col md:flex-row">
                <div className="p-6 flex-1 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-muted-foreground tracking-widest">{order.orderNumber || `#${order.id}`}</span>
                    <Badge variant="outline" className={`${getStatusColor(order.status)} font-bold border-none px-2 py-0.5 text-[10px]`}>
                      {order.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <h3 className="text-xl font-black group-hover:text-primary transition-colors">{order.supplierName}</h3>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-medium">Date:</span>
                      <span className="text-foreground font-bold">{new Date(order.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>
                
                <div className="bg-secondary/20 md:w-64 p-6 flex flex-col md:items-end justify-center gap-4 border-t md:border-t-0 md:border-l border-border/50 shrink-0">
                  <div className="md:text-right">
                    <div className="text-2xl font-black text-primary">{order.currency} {order.total.toLocaleString()}</div>
                    <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-black mt-1">{order.items?.length || 0} items</div>
                  </div>
                  <Link href={`/buyer/orders/${order.id}`}>
                    <Button variant="outline" className="w-full md:w-auto font-bold h-10 gap-2 border-border group-hover:border-primary/50 transition-all">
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
