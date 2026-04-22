import { useState } from "react";
import { useVitals } from "@/hooks/useVitals";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Search, Loader2, Info, AlertCircle, Bell } from "lucide-react";
import { toast } from "sonner";

type Anomaly = { metric: string; anomaly: string; severity: string; action: string };

const FUNC_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/health-ai`;

export default function AnomalyDetection() {
  const { vitals } = useVitals();
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzed, setAnalyzed] = useState(false);

  const detect = async () => {
    if (!vitals?.length) { toast.error("No vitals data to analyze. Log some vitals first."); return; }
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(FUNC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Analyze my recent vitals for anomalies." }],
          type: "anomaly_detection",
          healthContext: { vitals_history: vitals.slice(0, 14) },
        }),
      });
      if (!resp.ok) throw new Error("Failed");
      const data = await resp.json();
      setAnomalies(data.anomalies || []);
      setAnalyzed(true);
    } catch {
      toast.error("Analysis failed. Please try again.");
    }
    setLoading(false);
  };

  const severityIcon = (s: string) => {
    if (s === "alert") return <AlertCircle className="h-4 w-4 text-destructive" />;
    if (s === "warning") return <AlertTriangle className="h-4 w-4 text-warning" />;
    return <Info className="h-4 w-4 text-primary" />;
  };

  const severityVariant = (s: string): "destructive" | "secondary" | "outline" =>
    s === "alert" ? "destructive" : s === "warning" ? "secondary" : "outline";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Search className="h-6 w-6 text-primary" /> Anomaly Detection</h1>
        <p className="text-muted-foreground">AI scans your vitals for unusual patterns</p>
      </div>

      <Button onClick={detect} disabled={loading} className="gap-2">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Bell className="h-4 w-4" />}
        Scan for Anomalies
      </Button>

      {analyzed && anomalies.length === 0 && (
        <Card className="border-green-500/30 bg-green-500/5"><CardContent className="py-6 text-center">
          <p className="font-medium text-green-600">✅ No anomalies detected! Your vitals look normal.</p>
        </CardContent></Card>
      )}

      {anomalies.length > 0 && (
        <div className="space-y-3">
          {anomalies.map((a, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  {severityIcon(a.severity)}
                  <CardTitle className="text-base flex-1">{a.metric}</CardTitle>
                  <Badge variant={severityVariant(a.severity)}>{a.severity}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <p className="text-sm">{a.anomaly}</p>
                <p className="text-xs text-muted-foreground"><strong>Recommended:</strong> {a.action}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!analyzed && !loading && (
        <Card className="border-dashed"><CardContent className="py-12 text-center text-muted-foreground">
          <Search className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Click "Scan" to analyze your vitals history for unusual patterns.</p>
          <p className="text-xs mt-1">Works best with at least 3-5 days of vitals data.</p>
        </CardContent></Card>
      )}
    </div>
  );
}
