import React from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <header className="h-20 border-b border-border flex items-center px-8 md:px-16 justify-between sticky top-0 bg-background/95 backdrop-blur z-50">
        <div className="text-2xl font-bold text-primary tracking-tight">VELORA</div>
        <div className="flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost" className="font-medium">Sign In</Button>
          </Link>
          <Link href="/register">
            <Button className="font-medium bg-primary text-primary-foreground hover:bg-primary/90">Get Started</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-24 md:py-32 px-8 md:px-16 text-center max-w-5xl mx-auto flex flex-col items-center">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6">
            The Premium Procurement <br/><span className="text-primary">Ecosystem for HoReCa.</span>
          </h1>
          <p className="text-xl text-muted-foreground mb-10 max-w-3xl">
            Velora connects luxury hotels, fine dining restaurants, and premium cafes with verified world-class suppliers in the Middle East. Precision, power, and elegance in every transaction.
          </p>
          <div className="flex gap-4">
            <Link href="/register">
              <Button size="lg" className="h-12 px-8 text-lg">Join as Buyer</Button>
            </Link>
            <Link href="/register">
              <Button size="lg" variant="outline" className="h-12 px-8 text-lg">Become a Supplier</Button>
            </Link>
          </div>
        </section>

        {/* More marketing sections would go here */}
      </main>

      <footer className="border-t border-border py-12 px-8 md:px-16 text-center text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} VELORA. All rights reserved.</p>
      </footer>
    </div>
  );
}
