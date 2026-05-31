import React from "react";
import { useListInvoices } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, FileCheck, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function BuyerInvoices() {
  const { data: invoicesData, isLoading } = useListInvoices();

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'draft': return 'bg-muted text-muted-foreground border-border';
      case 'sent': return 'bg-warning/10 text-warning border-warning/20';
      case 'paid': return 'bg-success/10 text-success border-success/20';
      case 'overdue': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'cancelled': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
        <p className="text-muted-foreground mt-2">Manage your billing and payments.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : invoicesData?.data.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-lg border border-border border-dashed">
          <FileCheck className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">No invoices found</h3>
          <p className="text-muted-foreground mt-1">You don't have any invoices yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {invoicesData?.data.map((invoice) => (
            <Card key={invoice.id} className="hover:border-primary/50 transition-colors">
              <CardContent className="p-6 flex flex-col md:flex-row gap-6 md:items-center justify-between">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-medium text-foreground">{invoice.invoiceNumber}</span>
                    <Badge variant="outline" className={getStatusColor(invoice.status)}>
                      {invoice.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground mt-2">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-foreground">Order:</span> #{invoice.orderId}
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-foreground">Issued:</span> {new Date(invoice.createdAt).toLocaleDateString()}
                    </div>
                    {invoice.dueDate && (
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-foreground">Due:</span> {new Date(invoice.dueDate).toLocaleDateString()}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex flex-col md:items-end justify-between gap-4 md:pl-6 md:border-l border-border/50 shrink-0">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-foreground">{invoice.currency} {invoice.total}</div>
                  </div>
                  <Button variant="outline" className="w-full md:w-auto gap-2">
                    Download PDF <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
