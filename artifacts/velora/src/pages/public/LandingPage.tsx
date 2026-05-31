import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useListCategories } from "@workspace/api-client-react";
import { 
  Coffee, 
  UtensilsCrossed, 
  Beef, 
  Wine, 
  Package, 
  ChefHat,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Zap,
  History,
  Search
} from "lucide-react";
import logoSrc from "@assets/Velora_1780214210007.png";

export default function LandingPage() {
  const { data: categoriesData } = useListCategories();

  const getCategoryIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("coffee") || n.includes("beverage")) return Coffee;
    if (n.includes("food") || n.includes("dining")) return UtensilsCrossed;
    if (n.includes("meat")) return Beef;
    if (n.includes("wine") || n.includes("alcohol")) return Wine;
    if (n.includes("kitchen") || n.includes("chef")) return ChefHat;
    return Package;
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* NAVBAR */}
      <nav className="sticky top-0 w-full bg-background/95 backdrop-blur border-b border-border/40 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex-shrink-0">
              <img src={logoSrc} className="h-8" alt="VELORA" />
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login">
                <Button variant="ghost" className="font-medium">Sign In</Button>
              </Link>
              <Link href="/register">
                <Button className="font-medium bg-primary text-primary-foreground hover:bg-primary/90">Get Started</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <main className="flex-1">
        {/* HERO */}
        <section className="py-32 px-4 text-center max-w-7xl mx-auto flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium mb-8">
            🏆 Middle East's #1 HoReCa Procurement Platform
          </div>
          <h1 className="text-6xl md:text-8xl font-black tracking-tighter mb-8 leading-[1.1]">
            The Procurement<br/>
            <span className="text-primary italic">Ecosystem</span> for HoReCa.
          </h1>
          <p className="text-xl text-muted-foreground mb-12 max-w-3xl">
            CONNECTING HORECA TO TRUSTED SUPPLY. Velora connects luxury hotels, fine dining restaurants, and premium cafes with verified world-class suppliers in the Middle East.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 mb-20">
            <Link href="/register">
              <Button size="lg" className="h-14 px-10 text-lg bg-primary text-primary-foreground font-bold hover:bg-primary/90">
                Join as Buyer
              </Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline" className="h-14 px-10 text-lg border-primary text-primary hover:bg-primary/5 font-bold">
                Become a Supplier
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 w-full max-w-4xl border-t border-border/50 pt-12">
            {[
              { label: "Suppliers", value: "500+" },
              { label: "Countries", value: "12" },
              { label: "GMV", value: "$50M+" },
              { label: "Rating", value: "4.9★" }
            ].map((stat, i) => (
              <div key={i} className="flex flex-col items-center">
                <div className="text-3xl font-black text-foreground">{stat.value}</div>
                <div className="text-sm text-muted-foreground uppercase tracking-widest mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* HOW IT WORKS */}
        <section className="py-24 bg-card/30">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-16">How VELORA Works</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
              {[
                { step: 1, title: "Post Your RFQ", desc: "Define your requirements and broadcast to our network of verified suppliers.", icon: Search },
                { step: 2, title: "Receive Verified Quotes", desc: "Compare multiple offers side-by-side with full transparency.", icon: Zap },
                { step: 3, title: "Place Your Order", desc: "Confirm with a click and track your delivery in real-time.", icon: Package }
              ].map((item, i) => (
                <div key={i} className="relative flex flex-col items-center text-center p-8 bg-card rounded-2xl border border-border/50">
                  <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-xl mb-6 shadow-lg shadow-primary/20">
                    {item.step}
                  </div>
                  <item.icon className="w-12 h-12 text-primary/40 mb-4" />
                  <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                  <p className="text-muted-foreground">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CATEGORIES */}
        <section className="py-24">
          <div className="max-w-7xl mx-auto px-4">
            <h2 className="text-4xl font-bold text-center mb-16">Browse by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {categoriesData?.data?.map((cat: any) => {
                const Icon = getCategoryIcon(cat.name);
                return (
                  <div key={cat.id} className="group p-8 bg-card rounded-2xl border border-border/50 hover:border-primary/50 transition-all text-center cursor-pointer">
                    <div className="w-12 h-12 mx-auto mb-4 text-muted-foreground group-hover:text-primary transition-colors">
                      <Icon className="w-full h-full" />
                    </div>
                    <h3 className="font-bold">{cat.name}</h3>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* WHY VELORA */}
        <section className="py-24 bg-card/10">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {[
                { title: "Verified Suppliers Only", desc: "Every supplier on our platform undergoes a rigorous vetting process.", icon: ShieldCheck },
                { title: "RFQ-First Procurement", desc: "Optimized workflow for high-volume B2B sourcing and negotiation.", icon: Search },
                { title: "Real-Time Quotes", desc: "Get instant responses and track market pricing as it happens.", icon: Zap },
                { title: "Full Audit Trail", desc: "Complete transparency and compliance for every transaction.", icon: History }
              ].map((feature, i) => (
                <div key={i} className="flex gap-6 p-8 bg-card rounded-2xl border border-border/50">
                  <div className="w-12 h-12 shrink-0 text-primary">
                    <feature.icon className="w-full h-full" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-2">{feature.title}</h3>
                    <p className="text-muted-foreground">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA BANNER */}
        <section className="py-24 bg-primary/5 border-y border-primary/20">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-4xl font-bold mb-6">Ready to Transform Your Procurement?</h2>
            <p className="text-xl text-muted-foreground mb-10">
              Join the growing network of hospitality leaders choosing VELORA.
            </p>
            <Link href="/register">
              <Button size="lg" className="h-14 px-12 text-lg font-bold bg-primary text-primary-foreground shadow-xl shadow-primary/20">
                Get Started Free
              </Button>
            </Link>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-border/50 py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12 text-center md:text-left">
            <div className="md:col-span-2 flex flex-col items-center md:items-start">
              <img src={logoSrc} className="h-8 mb-6" alt="VELORA" />
              <p className="text-muted-foreground max-w-sm">
                CONNECTING HORECA TO TRUSTED SUPPLY. The Middle East's premier B2B SaaS marketplace.
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-6">Platform</h4>
              <ul className="space-y-4 text-muted-foreground text-sm">
                <li><Link href="/buyer">Buyers</Link></li>
                <li><Link href="/supplier">Suppliers</Link></li>
                <li><Link href="/marketplace">Marketplace</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-6">Company</h4>
              <ul className="space-y-4 text-muted-foreground text-sm">
                <li><Link href="/about">About Us</Link></li>
                <li><Link href="/contact">Contact</Link></li>
                <li><Link href="/privacy">Privacy Policy</Link></li>
              </ul>
            </div>
          </div>
          <div className="pt-8 border-t border-border/50 text-center text-muted-foreground text-sm">
            <p>&copy; {new Date().getFullYear()} VELORA. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
