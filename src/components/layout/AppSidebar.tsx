import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard, Heart, Activity, Droplets, Moon, Footprints,
  MessageCircle, ClipboardList, Pill, AlertCircle, FileText,
  Utensils, Dumbbell, Brain, Trophy, Newspaper, Users,
  Stethoscope, User, LogOut, Settings, Sparkles, Search,
  ImageIcon, Shield, Lock, BookOpen, Radar, ShieldAlert,
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarGroup,
  SidebarGroupContent, SidebarGroupLabel, SidebarHeader,
  SidebarMenu, SidebarMenuButton, SidebarMenuItem,
} from "@/components/ui/sidebar";

const navGroups = [
  {
    label: "Overview",
    items: [
      { title: "Dashboard", icon: LayoutDashboard, path: "/" },
      { title: "Profile", icon: User, path: "/profile" },
    ],
  },
  {
    label: "Health Tracking",
    items: [
      { title: "Vitals", icon: Activity, path: "/vitals" },
      { title: "Water Intake", icon: Droplets, path: "/water" },
      { title: "Sleep", icon: Moon, path: "/sleep" },
      { title: "Steps", icon: Footprints, path: "/steps" },
      { title: "Mood", icon: Brain, path: "/mood" },
    ],
  },
  {
    label: "AI Features",
    items: [
      { title: "Health Chat", icon: MessageCircle, path: "/chat" },
      { title: "Symptom Checker", icon: ClipboardList, path: "/symptoms" },
      { title: "Health Score", icon: Heart, path: "/score" },
      { title: "Trends", icon: Activity, path: "/trends" },
    ],
  },
  {
    label: "Machine Learning",
    items: [
      { title: "Disease Prediction", icon: Activity, path: "/ml/prediction" },
      { title: "Anomaly Detection", icon: Search, path: "/ml/anomalies" },
      { title: "Recommendations", icon: Sparkles, path: "/ml/recommendations" },
      { title: "Image Analysis", icon: ImageIcon, path: "/ml/image-analysis" },
    ],
  },
  {
    label: "Cyber Security",
    items: [
      { title: "Security Dashboard", icon: Shield, path: "/security/dashboard" },
      { title: "Encryption", icon: Lock, path: "/security/encryption" },
      { title: "Education", icon: BookOpen, path: "/security/education" },
      { title: "Threat Monitor", icon: Radar, path: "/security/threats" },
    ],
  },
  {
    label: "Health Tools",
    items: [
      { title: "Medications", icon: Pill, path: "/medications" },
      { title: "Emergency SOS", icon: AlertCircle, path: "/sos" },
      { title: "Reports", icon: FileText, path: "/reports" },
      { title: "Diet Plan", icon: Utensils, path: "/diet" },
      { title: "Workouts", icon: Dumbbell, path: "/workouts" },
    ],
  },
  {
    label: "Community",
    items: [
      { title: "Challenges", icon: Trophy, path: "/challenges" },
      { title: "Health News", icon: Newspaper, path: "/news" },
      { title: "Community", icon: Users, path: "/community" },
      { title: "Doctors", icon: Stethoscope, path: "/doctors" },
    ],
  },
  {
    label: "Administration",
    items: [
      { title: "Admin Panel", icon: ShieldAlert, path: "/admin" },
    ],
  },
];

export default function AppSidebar() {
  const location = useLocation();
  const { signOut } = useAuth();

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary">
            <Heart className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <span className="font-bold text-sm leading-none">HealthAI</span>
            <span className="block text-[10px] text-muted-foreground leading-none mt-0.5">Companion</span>
          </div>
        </Link>
      </SidebarHeader>

      <SidebarContent className="px-2">
        {navGroups.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.path}>
                    <SidebarMenuButton asChild isActive={location.pathname === item.path}>
                      <Link to={item.path} className="flex items-center gap-2.5">
                        <item.icon className="h-4 w-4" />
                        <span className="text-sm">{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>

      <SidebarFooter className="p-3 border-t border-sidebar-border">
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild>
              <Link to="/settings" className="flex items-center gap-2.5">
                <Settings className="h-4 w-4" /><span className="text-sm">Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={signOut} className="flex items-center gap-2.5 text-destructive hover:text-destructive">
              <LogOut className="h-4 w-4" /><span className="text-sm">Sign Out</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
