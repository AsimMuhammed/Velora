import React, { useState } from "react";
import { useListRfqs } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { FileText, Plus, Clock, Loader2, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function BuyerRfqs() {
  const [status, setStatus] = useState<string>("open");

  const { data: rfqsData, isLoading } = useListRfqs({
    query: {
      queryKey: ["rfqs", status],
    }
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'open': return 'bg-warning/10 text-warning border-warning/20';
      case 'closed': return 'bg-muted text-muted-foreground border-border';
      case 'awarded': return 'bg-success/10 text-success border-success/20';
      case 'cancelled': return 'bg-destructive/10 text-destructive border-destructive/20';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Request for Quotations</h1>
          <p className="text-muted-foreground mt-2">Manage your sourcing requests and evaluate bids.</p>
        </div>
        <Link href="/buyer/rfqs/new">
          <Button className="gap-2">
            <Plus className="w-4 h-4" />
            New RFQ
          </Button>
        </Link>
      </div>

      <Tabs value={status} onValueChange={setStatus} className="w-full">
        <TabsList className="bg-card border border-border w-full justify-start overflow-x-auto">
          <TabsTrigger value="open">Open ({rfqsData?.total || 0})</TabsTrigger>
          <TabsTrigger value="closed">Under Evaluation</TabsTrigger>
          <TabsTrigger value="awarded">Awarded</TabsTrigger>
          <TabsTrigger value="cancelled">Cancelled</TabsTrigger>
        </TabsList>

        <TabsContent value={status} className="mt-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-24">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : rfqsData?.data.length === 0 ? (
            <div className="text-center py-24 bg-card rounded-lg border border-border border-dashed">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium">No RFQs found</h3>
              <p className="text-muted-foreground mt-1 mb-6">You don't have any RFQs in this status.</p>
              <Link href="/buyer/rfqs/new">
                <Button>Create your first RFQ</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {rfqsData?.data.map((rfq) => (
                <Card key={rfq.id} className="hover:border-primary/50 transition-colors">
                  <CardContent className="p-6 flex flex-col md:flex-row gap-6 md:items-center justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-medium text-muted-foreground">#{rfq.id.toString().padStart(5, '0')}</span>
                        <Badge variant="outline" className={getStatusColor(rfq.status)}>
                          {rfq.status.toUpperCase()}
                        </Badge>
                      </div>
                      <h3 className="text-xl font-semibold tracking-tight">{rfq.title}</h3>
                      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-foreground">Category:</span> {rfq.categoryName || 'General'}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-medium text-foreground">Quantity:</span> {rfq.quantity} {rfq.unit}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          <span className="font-medium text-foreground">Deadline:</span> {rfq.deadline ? new Date(rfq.deadline).toLocaleDateString() : 'N/A'}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col md:items-end justify-between gap-4 md:pl-6 md:border-l border-border/50 shrink-0">
                      <div className="bg-secondary/50 rounded-md px-4 py-2 text-center">
                        <div className="text-2xl font-bold text-primary">{rfq.quotationCount || 0}</div>
                        <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">Bids Received</div>
                      </div>
                      <Link href={`/buyer/rfqs/${rfq.id}`}>
                        <Button variant="outline" className="w-full md:w-auto gap-2">
                          View Details <ArrowRight className="w-4 h-4" />
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
