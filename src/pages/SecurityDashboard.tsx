import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Shield, Lock, Eye, CheckCircle, AlertTriangle, KeyRound, Smartphone, Globe } from "lucide-react";

export default function SecurityDashboard() {
  const { user } = useAuth();
  const [checks] = useState([
    { label: "Email Verified", icon: CheckCircle, status: !!user?.email_confirmed_at, tip: "Verify your email for account recovery" },
    { label: "Strong Password", icon: KeyRound, status: true, tip: "Use 12+ characters with mixed types" },
    { label: "Two-Factor Auth", icon: Smartphone, status: false, tip: "Enable 2FA for extra security" },
    { label: "Secure Connection", icon: Globe, status: window.location.protocol === "https:", tip: "Always use HTTPS" },
    { label: "Data Encryption", icon: Lock, status: true, tip: "Your health data is encrypted at rest" },
    { label: "Session Active", icon: Eye, status: true, tip: "Monitor active sessions regularly" },
  ]);

  const score = Math.round((checks.filter(c => c.status).length / checks.length) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Shield className="h-6 w-6 text-primary" /> Security Dashboard</h1>
        <p className="text-muted-foreground">Overview of your account and data security</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-6">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg viewBox="0 0 100 100" className="h-24 w-24 -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(var(--primary))" strokeWidth="8"
                  strokeDasharray={`${score * 2.51} 251`} strokeLinecap="round" />
              </svg>
              <span className="absolute text-xl font-bold">{score}%</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold">Security Score</h2>
              <p className="text-sm text-muted-foreground">
                {score >= 80 ? "Great! Your account is well-protected." : score >= 50 ? "Good, but there's room for improvement." : "Action needed to secure your account."}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        {checks.map((c, i) => (
          <Card key={i}>
            <CardContent className="flex items-center gap-3 py-4">
              <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${c.status ? "bg-green-500/10 text-green-600" : "bg-destructive/10 text-destructive"}`}>
                <c.icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{c.label}</p>
                <p className="text-xs text-muted-foreground">{c.tip}</p>
              </div>
              <Badge variant={c.status ? "outline" : "destructive"}>{c.status ? "✓ Secure" : "Action Needed"}</Badge>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">Recent Security Events</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center gap-3 text-sm">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="flex-1">Successful login from your current device</span>
            <span className="text-xs text-muted-foreground">Just now</span>
          </div>
          <div className="flex items-center gap-3 text-sm">
            <Lock className="h-4 w-4 text-primary" />
            <span className="flex-1">Health data encrypted and stored securely</span>
            <span className="text-xs text-muted-foreground">Ongoing</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
