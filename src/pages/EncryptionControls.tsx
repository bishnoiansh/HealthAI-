import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Lock, Database, FileText, Heart, Shield, Info } from "lucide-react";
import { toast } from "sonner";

type Setting = { id: string; label: string; desc: string; icon: React.ElementType; enabled: boolean; locked?: boolean };

export default function EncryptionControls() {
  const [settings, setSettings] = useState<Setting[]>([
    { id: "vitals", label: "Vitals Data Encryption", desc: "Encrypt heart rate, BP, SpO2, and other vitals at rest", icon: Heart, enabled: true, locked: true },
    { id: "profile", label: "Profile Data Encryption", desc: "Encrypt personal information and health conditions", icon: Database, enabled: true, locked: true },
    { id: "reports", label: "Report Encryption", desc: "Encrypt generated health reports and exports", icon: FileText, enabled: true },
    { id: "chat", label: "Chat History Encryption", desc: "Encrypt AI health chat conversation history", icon: Shield, enabled: true },
  ]);

  const toggle = (id: string) => {
    const s = settings.find(s => s.id === id);
    if (s?.locked) { toast.info("Core health data encryption cannot be disabled for your safety."); return; }
    setSettings(prev => prev.map(s => s.id === id ? { ...s, enabled: !s.enabled } : s));
    toast.success("Encryption setting updated.");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Lock className="h-6 w-6 text-primary" /> Data Encryption Controls</h1>
        <p className="text-muted-foreground">Manage how your health data is protected</p>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-primary/5 p-3 text-xs text-muted-foreground">
        <Info className="h-4 w-4 mt-0.5 shrink-0 text-primary" />
        <p>All your data is encrypted using AES-256 encryption at rest. Core health data encryption is always on and cannot be disabled.</p>
      </div>

      <div className="space-y-3">
        {settings.map((s) => (
          <Card key={s.id}>
            <CardContent className="flex items-center gap-4 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <s.icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium">{s.label}</p>
                  {s.locked && <Badge variant="outline" className="text-[10px]">Required</Badge>}
                </div>
                <p className="text-xs text-muted-foreground">{s.desc}</p>
              </div>
              <Switch checked={s.enabled} onCheckedChange={() => toggle(s.id)} />
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Encryption Details</CardTitle>
          <CardDescription>Technical overview of data protection</CardDescription>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-muted-foreground">Algorithm</span><span className="font-medium">AES-256-GCM</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Transport</span><span className="font-medium">TLS 1.3</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Key Rotation</span><span className="font-medium">Automatic (90 days)</span></div>
          <div className="flex justify-between"><span className="text-muted-foreground">Compliance</span><span className="font-medium">HIPAA-ready</span></div>
        </CardContent>
      </Card>
    </div>
  );
}
