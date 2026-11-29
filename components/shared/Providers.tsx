"use client";

import React from "react";
import { AccountingProvider } from "@/lib/store";
import ToastContainer from "@/components/shared/ToastContainer";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <AccountingProvider>
      <ToastContainer />
      {children}
    </AccountingProvider>
  );
}
