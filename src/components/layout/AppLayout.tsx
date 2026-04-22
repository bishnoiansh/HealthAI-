import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import AppSidebar from "./AppSidebar";
import MobileNav from "./MobileNav";
import { useIsMobile } from "@/hooks/use-mobile";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const isMobile = useIsMobile();

  return (
    <SidebarProvider>
      {!isMobile && <AppSidebar />}
      <main className="flex-1 min-h-screen pb-16 md:pb-0">
        <header className="sticky top-0 z-40 flex h-14 items-center gap-2 border-b bg-card px-4 md:px-6">
          {!isMobile && <SidebarTrigger />}
          <h2 className="text-sm font-semibold">AI Health Companion</h2>
        </header>
        <div className="p-4 md:p-6">{children}</div>
      </main>
      {isMobile && <MobileNav />}
    </SidebarProvider>
  );
}
