import React, { useState } from "react";
import { useListCompanies, useListSavedSuppliers } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Star, Building2, CheckCircle2, Loader2, Bookmark } from "lucide-react";

export default function BuyerSuppliers() {
  const [search, setSearch] = useState("");

  const { data: companiesData, isLoading } = useListCompanies({
    query: {
      queryKey: ["companies", search, "supplier"],
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Suppliers Directory</h1>
          <p className="text-muted-foreground mt-2">Find and connect with verified HoReCa suppliers.</p>
        </div>
      </div>

      <div className="bg-card p-4 rounded-lg border border-border flex gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input 
            placeholder="Search by company name, category, or location..." 
            className="pl-9 bg-background"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : companiesData?.data.length === 0 ? (
        <div className="text-center py-24 bg-card rounded-lg border border-border border-dashed">
          <Building2 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium">No suppliers found</h3>
          <p className="text-muted-foreground mt-1">Try adjusting your search criteria.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {companiesData?.data.map((company) => (
            <Card key={company.id} className="overflow-hidden hover:border-primary/50 transition-colors flex flex-col">
              <CardHeader className="p-6 pb-4 flex flex-row items-start justify-between space-y-0">
                <div className="flex gap-4 items-start">
                  <div className="w-12 h-12 rounded-md bg-secondary flex items-center justify-center shrink-0 border border-border">
                    {company.logo ? (
                      <img src={company.logo} alt={company.name} className="w-full h-full object-contain rounded-md" />
                    ) : (
                      <Building2 className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {company.name}
                      {company.verified && <CheckCircle2 className="w-4 h-4 text-primary" />}
                    </CardTitle>
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <MapPin className="w-3 h-3" />
                      {company.city}, {company.country}
                    </div>
                  </div>
                </div>
                <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-primary">
                  <Bookmark className="w-4 h-4" />
                </Button>
              </CardHeader>
              <CardContent className="p-6 pt-0 flex-1 flex flex-col">
                <div className="flex items-center gap-4 text-sm mb-4">
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 fill-primary text-primary" />
                    <span className="font-medium">{company.rating?.toFixed(1) || "New"}</span>
                    <span className="text-muted-foreground">({company.reviewCount} reviews)</span>
                  </div>
                  <div className="text-muted-foreground">•</div>
                  <div className="text-muted-foreground">{company.productCount} products</div>
                </div>
                
                <div className="flex flex-wrap gap-2 mb-6">
                  {company.categories?.slice(0, 3).map((cat, i) => (
                    <Badge key={i} variant="secondary" className="bg-secondary/50 font-normal">
                      {cat}
                    </Badge>
                  ))}
                  {company.categories && company.categories.length > 3 && (
                    <Badge variant="secondary" className="bg-secondary/50 font-normal">
                      +{company.categories.length - 3} more
                    </Badge>
                  )}
                </div>

                <div className="mt-auto grid grid-cols-2 gap-3 pt-4 border-t border-border/50">
                  <Button variant="outline" className="w-full">View Profile</Button>
                  <Button className="w-full">Message</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
