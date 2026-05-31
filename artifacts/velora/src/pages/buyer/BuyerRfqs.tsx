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
    status
  });

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'open': return 'bg-primary/10 text-primary border-primary/20';
      case 'closed': return 'bg-accent/10 text-accent border-accent/20';
      case 'awarded': return 'bg-success/10 text-success border-success/20';
      case 'cancelled': return 'bg-destructive/10 text-destructive border-destructive/20';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Request for Quotations</h1>
          <p className="text-muted-foreground mt-1">Broadcast your sourcing needs to verified premium suppliers.</p>
        </div>
        <Link href="/buyer/rfqs/new">
          <Button className="gap-2 bg-primary text-primary-foreground font-bold h-11 px-6 shadow-lg shadow-primary/20">
            <Plus className="w-4 h-4" />
            New RFQ
          </Button>
        </Link>
      </div>

      <Tabs value={status} onValueChange={setStatus} className="w-full">
        <TabsList className="bg-card border border-border/50 w-full justify-start overflow-x-auto h-12 p-1 rounded-xl">
          <TabsTrigger 
            value="open" 
            className="rounded-lg px-6 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:font-bold transition-all"
          >
            Open
          </TabsTrigger>
          <TabsTrigger 
            value="closed"
            className="rounded-lg px-6 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:font-bold transition-all"
          >
            Under Evaluation
          </TabsTrigger>
          <TabsTrigger 
            value="awarded"
            className="rounded-lg px-6 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:font-bold transition-all"
          >
            Awarded
          </TabsTrigger>
          <TabsTrigger 
            value="cancelled"
            className="rounded-lg px-6 data-[state=active]:bg-primary/10 data-[state=active]:text-primary data-[state=active]:font-bold transition-all"
          >
            Cancelled
          </TabsTrigger>
        </TabsList>

        <TabsContent value={status} className="mt-8">
          {isLoading ? (
            <div className="flex items-center justify-center py-32">
              <Loader2 className="w-10 h-10 animate-spin text-primary" />
            </div>
          ) : rfqsData?.data.length === 0 ? (
            <div className="text-center py-32 bg-card rounded-2xl border border-border/50 border-dashed">
              <FileText className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
              <h3 className="text-xl font-bold">No RFQs found</h3>
              <p className="text-muted-foreground mt-2 mb-8">You don't have any RFQs in this status.</p>
              <Link href="/buyer/rfqs/new">
                <Button variant="outline" className="border-primary text-primary hover:bg-primary/5 font-bold">
                  Create your first RFQ
                </Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {rfqsData?.data.map((rfq) => (
                <Card key={rfq.id} className="bg-card border-border/50 rounded-xl hover:border-primary/30 transition-all group overflow-hidden">
                  <CardContent className="p-0 flex flex-col md:flex-row">
                    <div className="p-6 flex-1 space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-bold text-muted-foreground tracking-widest">#{rfq.id.toString().padStart(5, '0')}</span>
                        <Badge variant="outline" className={`${getStatusColor(rfq.status)} font-bold border-none px-2 py-0.5 text-[10px]`}>
                          {rfq.status.toUpperCase()}
                        </Badge>
                      </div>
                      <h3 className="text-xl font-black group-hover:text-primary transition-colors">{rfq.title}</h3>
                      <div className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground font-medium">Category:</span>
                          <span className="text-foreground font-bold">{rfq.categoryName || 'General'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-muted-foreground font-medium">Quantity:</span>
                          <span className="text-foreground font-bold">{rfq.quantity} {rfq.unit}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-primary/60" />
                          <span className="text-muted-foreground font-medium">Deadline:</span>
                          <span className="text-foreground font-bold">{rfq.deadline ? new Date(rfq.deadline).toLocaleDateString() : 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="bg-secondary/20 md:w-56 p-6 flex flex-col items-center justify-center gap-4 border-t md:border-t-0 md:border-l border-border/50 shrink-0">
                      <div className="text-center">
                        <div className="w-12 h-12 rounded-full bg-primary/20 text-primary flex items-center justify-center text-xl font-black mx-auto mb-1">
                          {rfq.quotationCount || 0}
                        </div>
                        <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-black">Bids Received</div>
                      </div>
                      <Link href={`/buyer/rfqs/${rfq.id}`}>
                        <Button variant="outline" className="w-full font-bold h-10 gap-2 border-border group-hover:border-primary/50 transition-all">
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
