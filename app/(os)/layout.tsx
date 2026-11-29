"use client";

import React from "react";
import Header from "@/components/shared/Header";
import Sidebar from "@/components/shared/Sidebar";
import MobileBottomDock from "@/components/mobile/MobileBottomDock";
import MobileSlideMenu from "@/components/mobile/MobileSlideMenu";
import ToastContainer from "@/components/shared/ToastContainer";
import { AccountingProvider } from "@/lib/store";

export default function OSLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-black text-neutral-100 flex flex-col font-sans selection:bg-white/20 selection:text-white">
      <Header />
      <div className="flex flex-1 w-full max-w-[1600px] mx-auto">
        <Sidebar />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-12 overflow-x-hidden">
          {children}
        </main>
      </div>
      <MobileBottomDock />
      <MobileSlideMenu />
    </div>
  );
}
