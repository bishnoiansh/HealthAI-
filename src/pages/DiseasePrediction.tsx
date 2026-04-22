import { useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { useVitals } from "@/hooks/useVitals";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertTriangle, ShieldCheck, Activity, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

type Risk = { name: string; level: string; confidence: number; explanation: string; tips: string[] };

const FUNC_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/health-ai`;

export default function DiseasePrediction() {
  const { profile } = useProfile();
  const { vitals } = useVitals();
  const [risks, setRisks] = useState<Risk[]>([]);
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const healthContext = {
        age: profile?.age, gender: profile?.gender, weight_kg: profile?.weight_kg,
        height_cm: profile?.height_cm, activity_level: profile?.activity_level,
        conditions: profile?.conditions, diet_type: profile?.diet_type,
        sleep_hours: profile?.sleep_hours,
        latest_vitals: vitals?.[0] || null,
      };

      const resp = await fetch(FUNC_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`,
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Analyze my health profile for potential risk factors." }],
          type: "disease_prediction",
          healthContext,
        }),
      });

      if (!resp.ok) throw new Error("Failed to get prediction");
      const data = await resp.json();
      setRisks(data.risks || []);
    } catch {
      toast.error("Failed to analyze. Please try again.");
    }
    setLoading(false);
  };

  const levelColor = (l: string) => l === "High" ? "destructive" : l === "Medium" ? "secondary" : "outline";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Activity className="h-6 w-6 text-primary" /> Disease Risk Prediction</h1>
        <p className="text-muted-foreground">AI-powered health risk assessment based on your profile</p>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-warning" />
        <p>⚠️ This is <strong>not a medical diagnosis</strong>. Risk predictions are statistical estimates. Always consult a healthcare professional.</p>
      </div>

      <Button onClick={analyze} disabled={loading} className="gap-2">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        {risks.length ? "Re-analyze" : "Analyze My Health Risks"}
      </Button>

      {risks.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {risks.map((risk, i) => (
            <Card key={i}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{risk.name}</CardTitle>
                  <Badge variant={levelColor(risk.level)}>{risk.level} Risk</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Confidence</span><span>{risk.confidence}%</span>
                  </div>
                  <Progress value={risk.confidence} className="h-2" />
                </div>
                <p className="text-sm text-muted-foreground">{risk.explanation}</p>
                <div className="space-y-1">
                  <p className="text-xs font-medium">Prevention Tips:</p>
                  <ul className="text-xs text-muted-foreground space-y-0.5">
                    {risk.tips.map((t, j) => <li key={j} className="flex items-start gap-1"><ShieldCheck className="h-3 w-3 mt-0.5 shrink-0 text-primary" />{t}</li>)}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && risks.length === 0 && (
        <Card className="border-dashed"><CardContent className="py-12 text-center text-muted-foreground">
          <Activity className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Click "Analyze" to get your personalized health risk assessment.</p>
          <p className="text-xs mt-1">Make sure your profile and vitals are up to date for best results.</p>
        </CardContent></Card>
      )}
    </div>
  );
}
