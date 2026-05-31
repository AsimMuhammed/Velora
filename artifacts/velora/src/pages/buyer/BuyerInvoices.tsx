import React from "react";
import { useListInvoices } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Loader2, FileCheck, ArrowRight, Download } from "lucide-react";

export default function BuyerInvoices() {
  const { data: invoicesData, isLoading } = useListInvoices();

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'draft': return 'bg-muted text-muted-foreground border-border';
      case 'sent': return 'bg-primary/10 text-primary border-primary/20';
      case 'paid': return 'bg-success/10 text-success border-success/20';
      case 'overdue': return 'bg-destructive/10 text-destructive border-destructive/20';
      case 'cancelled': return 'bg-muted text-muted-foreground border-border';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Invoices</h1>
        <p className="text-muted-foreground mt-1">Manage your billing, payments, and financial history.</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : invoicesData?.data.length === 0 ? (
        <div className="text-center py-32 bg-card rounded-2xl border border-border/50 border-dashed">
          <FileCheck className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h3 className="text-xl font-bold">No invoices found</h3>
          <p className="text-muted-foreground mt-2">You don't have any invoices yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {invoicesData?.data.map((invoice) => (
            <Card key={invoice.id} className="bg-card border-border/50 rounded-xl hover:border-primary/30 transition-all group overflow-hidden">
              <CardContent className="p-0 flex flex-col md:flex-row">
                <div className="p-6 flex-1 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-muted-foreground tracking-widest">{invoice.invoiceNumber}</span>
                    <Badge variant="outline" className={`${getStatusColor(invoice.status)} font-bold border-none px-2 py-0.5 text-[10px]`}>
                      {invoice.status.toUpperCase()}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-medium">Order:</span>
                      <span className="text-foreground font-bold">#{invoice.orderId}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-medium">Issued:</span>
                      <span className="text-foreground font-bold">{new Date(invoice.createdAt).toLocaleDateString()}</span>
                    </div>
                    {invoice.dueDate && (
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground font-medium">Due:</span>
                        <span className="text-foreground font-bold">{new Date(invoice.dueDate).toLocaleDateString()}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="bg-secondary/20 md:w-64 p-6 flex flex-col md:items-end justify-center gap-4 border-t md:border-t-0 md:border-l border-border/50 shrink-0">
                  <div className="md:text-right">
                    <div className="text-2xl font-black text-primary">{invoice.currency} {invoice.total.toLocaleString()}</div>
                  </div>
                  <Button variant="outline" className="w-full md:w-auto font-bold h-10 gap-2 border-border group-hover:border-primary/50 transition-all">
                    Download <Download className="w-4 h-4" />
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
