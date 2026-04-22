import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, Activity, MessageCircle, Heart, User } from "lucide-react";

const tabs = [
  { icon: LayoutDashboard, label: "Home", path: "/" },
  { icon: Activity, label: "Vitals", path: "/vitals" },
  { icon: MessageCircle, label: "Chat", path: "/chat" },
  { icon: Heart, label: "Score", path: "/score" },
  { icon: User, label: "Profile", path: "/profile" },
];

export default function MobileNav() {
  const location = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t bg-card md:hidden">
      <div className="flex items-center justify-around py-2">
        {tabs.map((tab) => {
          const active = location.pathname === tab.path;
          return (
            <Link key={tab.path} to={tab.path} className={`flex flex-col items-center gap-0.5 px-3 py-1 text-[10px] transition-colors ${active ? "text-primary" : "text-muted-foreground"}`}>
              <tab.icon className={`h-5 w-5 ${active ? "text-primary" : ""}`} />
              {tab.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
