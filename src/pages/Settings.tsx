import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Settings as SettingsIcon, LogOut, User, Shield, Bell } from "lucide-react";
import { Link } from "react-router-dom";

export default function Settings() {
  const { user, signOut } = useAuth();
  const { profile } = useProfile();

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-muted-foreground">Manage your account</p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><User className="h-4 w-4" /> Account</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm">Email</span>
            <span className="text-sm text-muted-foreground">{user?.email}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Name</span>
            <span className="text-sm text-muted-foreground">{profile?.full_name || "Not set"}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-sm">Onboarding</span>
            <Badge variant={profile?.onboarding_completed ? "default" : "secondary"}>
              {profile?.onboarding_completed ? "Complete" : "Incomplete"}
            </Badge>
          </div>
          <Button asChild variant="outline" className="w-full">
            <Link to="/profile">Edit Profile</Link>
          </Button>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Shield className="h-4 w-4" /> Privacy</CardTitle></CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Your health data is stored securely and only accessible by you. We do not share your data with third parties.</p>
        </CardContent>
      </Card>

      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base flex items-center gap-2"><Bell className="h-4 w-4" /> About</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          <p className="text-sm text-muted-foreground">AI Health Companion v1.0</p>
          <p className="text-xs text-muted-foreground">This application provides general health information only. It is not a substitute for professional medical advice, diagnosis, or treatment.</p>
        </CardContent>
      </Card>

      <Button variant="destructive" className="w-full" onClick={signOut}>
        <LogOut className="h-4 w-4 mr-2" /> Sign Out
      </Button>
    </div>
  );
}
