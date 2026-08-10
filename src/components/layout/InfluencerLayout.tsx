"use client";

import { useState } from "react";
import InfluencerSidebar from "./InfluencerSidebar";
import InfluencerHeader from "./InfluencerHeader";
import EmailVerificationBanner from "@/components/features/auth/emailVerificationBanner";

interface InfluencerLayoutProps {
  children: React.ReactNode;
  pageTitle?: string;
}

function InfluencerLayout({ children, pageTitle }: InfluencerLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background font-sans antialiased">
      {/* Sidebar */}
      <InfluencerSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Container */}
      <div className="flex flex-1 flex-col min-w-0">
        <InfluencerHeader
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          pageTitle={pageTitle}
        />
        <EmailVerificationBanner />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}

export default InfluencerLayout;
