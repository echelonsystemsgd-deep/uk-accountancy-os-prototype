"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import Header from "@/components/shared/Header";
import Sidebar from "@/components/shared/Sidebar";
import MobileBottomDock from "@/components/mobile/MobileBottomDock";
import MobileSlideMenu from "@/components/mobile/MobileSlideMenu";
import ToastContainer from "@/components/shared/ToastContainer";
import { useAccounting } from "@/lib/store";
import { Lock } from "lucide-react";

export default function OSLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { isAuthenticated, isAuthLoaded } = useAccounting();

  // Strict route protection: redirect unauthenticated visitors to /login
  useEffect(() => {
    if (isAuthLoaded && !isAuthenticated) {
      router.replace("/login");
    }
  }, [isAuthLoaded, isAuthenticated, router]);

  // Loading state while verifying credentials from secure session
  if (!isAuthLoaded) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center font-mono">
        <div className="flex items-center space-x-2 text-xs text-neutral-400">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Verifying Sovereign Session...</span>
        </div>
      </div>
    );
  }

  // Access restriction gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center font-mono p-4">
        <div className="p-6 rounded-2xl bg-white/[0.04] border border-white/10 text-center max-w-sm space-y-3">
          <Lock className="w-6 h-6 text-amber-400 mx-auto" />
          <h2 className="text-sm font-bold text-white">Private Sovereign Ledger</h2>
          <p className="text-xs text-neutral-400 font-sans">
            Authentication required. Redirecting to director gateway...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-neutral-100 flex flex-col font-sans selection:bg-white/20 selection:text-white">
      <Header />
      <div className="flex flex-1 w-full max-w-[1600px] mx-auto">
        <Sidebar />
        <main className="flex-1 min-w-0 px-3 pt-4 pb-36 sm:px-6 sm:pt-6 sm:pb-36 lg:px-8 lg:pt-8 lg:pb-12 overflow-x-hidden">
          {children}
        </main>
      </div>
      <MobileBottomDock />
      <MobileSlideMenu />
      <ToastContainer />
    </div>
  );
}
