import React from "react";
import { Navbar } from "@/components/layout/Navbar";
import { BottomNav } from "@/components/layout/BottomNav";

export default function PlataformaLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFF5EC]">
      <Navbar variant="plataforma" />
      <main id="contenido-principal" className="flex-1 pb-24 lg:pb-10">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}
