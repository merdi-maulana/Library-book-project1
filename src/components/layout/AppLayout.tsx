import { Outlet } from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import Navbar from "./Navbar";
import Footer from "./Footer";

export default function AppLayout() {
  return (
    <div className="w-full min-h-screen flex flex-col bg-neutral-50">
      <Navbar />
      <main className="flex-1 w-full max-w-screen-xl mx-auto px-4 md:px-8 py-6">
        <Outlet />
      </main>
      <Footer />
      <Toaster />
    </div>
  );
}
