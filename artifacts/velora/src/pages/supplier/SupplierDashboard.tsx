import React from "react";
import { useAuth } from "@/contexts/AuthContext";

export default function SupplierDashboard() {
  const { user } = useAuth();
  
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Supplier Dashboard</h1>
        <p className="text-muted-foreground mt-2">Welcome back, {user?.firstName}.</p>
      </div>
      
      {/* Dashboard content */}
    </div>
  );
}
