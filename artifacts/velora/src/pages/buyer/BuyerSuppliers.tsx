import React, { useState } from "react";
import { useListCompanies } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Star, Building2, CheckCircle2, Loader2, Bookmark } from "lucide-react";

export default function BuyerSuppliers() {
  const [search, setSearch] = useState("");

  const { data: companiesData, isLoading } = useListCompanies({
    search,
    type: "supplier"
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-foreground">Suppliers Directory</h1>
        <p className="text-muted-foreground mt-1">Connect with the Middle East's most trusted HoReCa partners.</p>
      </div>

      <div className="flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input 
            placeholder="Search by name, category, or region..." 
            className="pl-12 h-14 bg-card border-border/50 text-lg rounded-xl focus-visible:ring-primary/50"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : companiesData?.data.length === 0 ? (
        <div className="text-center py-32 bg-card rounded-2xl border border-border/50 border-dashed">
          <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h3 className="text-xl font-bold">No suppliers found</h3>
          <p className="text-muted-foreground mt-2">Try broadening your search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {companiesData?.data.map((company) => (
            <Card key={company.id} className="overflow-hidden bg-card border-border/50 rounded-xl hover:border-primary/50 transition-all group flex flex-col p-5">
              <div className="flex justify-between items-start mb-6">
                <div className="flex gap-4">
                  <div className="w-14 h-14 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xl shrink-0">
                    {company.logo ? (
                      <img src={company.logo} alt={company.name} className="w-full h-full object-contain rounded-full" />
                    ) : (
                      company.name.charAt(0)
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg flex items-center gap-1.5 group-hover:text-primary transition-colors">
                      {company.name}
                      {company.verified && <CheckCircle2 className="w-4 h-4 text-primary" />}
                    </h3>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {company.city}, {company.country}
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary -mt-1 -mr-1">
                  <Bookmark className="w-5 h-5" />
                </Button>
              </div>

              <div className="flex items-center gap-4 text-sm mb-6 bg-secondary/30 p-3 rounded-lg">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-primary text-primary" />
                  <span className="font-bold text-foreground">{company.rating?.toFixed(1) || "4.5"}</span>
                  <span className="text-muted-foreground text-xs">({company.reviewCount || 24} reviews)</span>
                </div>
                <div className="w-1 h-1 rounded-full bg-muted-foreground/30" />
                <div className="text-muted-foreground font-medium text-xs uppercase tracking-tighter">
                  {company.productCount || 0} Products
                </div>
              </div>
              
              <div className="flex flex-wrap gap-2 mb-8 flex-1">
                {company.categories?.slice(0, 3).map((cat, i) => (
                  <Badge key={i} variant="secondary" className="bg-secondary/50 text-foreground font-medium border-none px-2.5 py-0.5">
                    {cat}
                  </Badge>
                ))}
                {company.categories && company.categories.length > 3 && (
                  <Badge variant="secondary" className="bg-secondary/50 text-foreground/60 font-medium border-none">
                    +{company.categories.length - 3}
                  </Badge>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3 pt-4 border-t border-border/50">
                <Button variant="outline" className="w-full font-bold h-11">Profile</Button>
                <Button className="w-full font-bold h-11">Message</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
