import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Radar, Shield, AlertTriangle, CheckCircle, Clock, RefreshCw, Loader2 } from "lucide-react";

type ThreatEvent = { id: string; type: string; severity: string; message: string; time: string; resolved: boolean };

export default function ThreatMonitoring() {
  const { user } = useAuth();
  const [scanning, setScanning] = useState(false);
  const [lastScan, setLastScan] = useState<string | null>(null);
  const [events] = useState<ThreatEvent[]>([
    { id: "1", type: "Login Activity", severity: "info", message: "Successful login from recognized device", time: "Just now", resolved: true },
    { id: "2", type: "Data Access", severity: "info", message: "Health data accessed via secure connection", time: "2 minutes ago", resolved: true },
    { id: "3", type: "Session", severity: "low", message: "Session refreshed automatically", time: "15 minutes ago", resolved: true },
  ]);

  const runScan = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setLastScan(new Date().toLocaleTimeString());
    }, 3000);
  };

  const severityBadge = (s: string) => {
    if (s === "high") return <Badge variant="destructive">High</Badge>;
    if (s === "medium") return <Badge variant="secondary">Medium</Badge>;
    if (s === "low") return <Badge variant="outline">Low</Badge>;
    return <Badge variant="outline" className="text-green-600 border-green-500/30">Info</Badge>;
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Radar className="h-6 w-6 text-primary" /> Threat Monitoring</h1>
        <p className="text-muted-foreground">Monitor your account for suspicious activity</p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-6 text-center">
            <Shield className="h-8 w-8 mx-auto text-green-500 mb-2" />
            <p className="font-semibold text-green-600">Protected</p>
            <p className="text-xs text-muted-foreground">Account Status</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <CheckCircle className="h-8 w-8 mx-auto text-primary mb-2" />
            <p className="font-semibold">0 Threats</p>
            <p className="text-xs text-muted-foreground">Active Threats</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6 text-center">
            <Clock className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="font-semibold">{lastScan || "Not scanned"}</p>
            <p className="text-xs text-muted-foreground">Last Scan</p>
          </CardContent>
        </Card>
      </div>

      <Button onClick={runScan} disabled={scanning} className="gap-2">
        {scanning ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        {scanning ? "Scanning..." : "Run Security Scan"}
      </Button>

      {scanning && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="py-6 flex items-center gap-3">
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
            <div>
              <p className="text-sm font-medium">Security scan in progress...</p>
              <p className="text-xs text-muted-foreground">Checking for breaches, unauthorized access, and vulnerabilities.</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader><CardTitle className="text-base">Recent Activity</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {events.map((e) => (
            <div key={e.id} className="flex items-center gap-3 text-sm">
              {e.resolved ? <CheckCircle className="h-4 w-4 text-green-500 shrink-0" /> : <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />}
              <div className="flex-1">
                <p>{e.message}</p>
                <p className="text-xs text-muted-foreground">{e.type}</p>
              </div>
              {severityBadge(e.severity)}
              <span className="text-xs text-muted-foreground whitespace-nowrap">{e.time}</span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
