import React, { useState } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Search, Filter, Loader2, Package } from "lucide-react";

export default function BuyerMarketplace() {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("all");

  const { data: categories } = useListCategories();
  const { data: productsData, isLoading } = useListProducts({
    search,
    categoryId: activeCategory === "all" ? undefined : parseInt(activeCategory)
  });

  return (
    <div className="space-y-8">
      {/* Header & Search */}
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Marketplace</h1>
          <p className="text-muted-foreground mt-1">Discover premium products from verified global suppliers.</p>
        </div>

        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input 
              placeholder="Search products, SKUs, or suppliers..." 
              className="pl-12 h-14 bg-card border-border/50 text-lg rounded-xl focus-visible:ring-primary/50"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" className="h-14 px-6 gap-2 border-border/50 bg-card rounded-xl font-bold">
            <Filter className="w-5 h-5" />
            More Filters
          </Button>
        </div>

        {/* Category Chips */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <Button 
            variant={activeCategory === "all" ? "default" : "outline"}
            className={`rounded-full px-6 h-10 whitespace-nowrap font-medium ${activeCategory === "all" ? "bg-primary text-primary-foreground" : "bg-card border-border/50 text-muted-foreground hover:text-foreground"}`}
            onClick={() => setActiveCategory("all")}
          >
            All Products
          </Button>
          {categories?.map((cat: any) => (
            <Button 
              key={cat.id}
              variant={activeCategory === cat.id.toString() ? "default" : "outline"}
              className={`rounded-full px-6 h-10 whitespace-nowrap font-medium ${activeCategory === cat.id.toString() ? "bg-primary text-primary-foreground" : "bg-card border-border/50 text-muted-foreground hover:text-foreground"}`}
              onClick={() => setActiveCategory(cat.id.toString())}
            >
              {cat.name}
            </Button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-10 h-10 animate-spin text-primary" />
        </div>
      ) : productsData?.data.length === 0 ? (
        <div className="text-center py-32 bg-card rounded-2xl border border-border/50 border-dashed">
          <Package className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-20" />
          <h3 className="text-xl font-bold">No products found</h3>
          <p className="text-muted-foreground mt-2">Try adjusting your search or filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {productsData?.data.map((product) => (
            <Card key={product.id} className="overflow-hidden bg-card border-border/50 rounded-xl hover:border-primary/50 transition-all group flex flex-col">
              <div className="aspect-video bg-secondary/30 relative overflow-hidden shrink-0">
                {product.images && product.images.length > 0 ? (
                  <img 
                    src={product.images[0]} 
                    alt={product.name} 
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground/20">
                    <Package className="w-16 h-16" />
                  </div>
                )}
                {product.featured && (
                  <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground font-bold shadow-lg">
                    FEATURED
                  </Badge>
                )}
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="mb-4">
                  <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors line-clamp-1">{product.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1 uppercase tracking-widest font-medium">{product.companyName}</p>
                </div>
                <div className="mt-auto">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-black text-primary">
                      {product.price ? `$${product.price.toLocaleString()}` : "POA"}
                    </span>
                    <span className="text-xs text-muted-foreground font-medium">/ {product.unit}</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground mt-2 uppercase tracking-tighter font-bold">
                    MIN ORDER: {product.minOrderQty} {product.unit}
                  </div>
                </div>
              </div>
              <CardFooter className="p-5 pt-0 mt-auto">
                <Button className="w-full h-11 font-bold group-hover:bg-primary group-hover:text-primary-foreground transition-all" variant="outline">
                  Request Quote
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
