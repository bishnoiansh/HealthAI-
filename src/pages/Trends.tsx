import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, TrendingUp, TrendingDown, Minus, RefreshCw, Loader2, AlertTriangle, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const TRENDS_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/health-ai`;

export default function Trends() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);

  const analyzeTrends = async () => {
    if (!user) return;
    setLoading(true);
    setAnalysis("");

    try {
      const { data: vitals } = await supabase.from("vitals").select("*").eq("user_id", user.id).order("recorded_at", { ascending: false }).limit(14);
      const { data: water } = await supabase.from("water_intake").select("*").eq("user_id", user.id).order("date", { ascending: false }).limit(14);
      const { data: sleep } = await supabase.from("sleep_logs").select("*").eq("user_id", user.id).order("date", { ascending: false }).limit(14);
      const { data: steps } = await supabase.from("step_logs").select("*").eq("user_id", user.id).order("date", { ascending: false }).limit(14);

      const healthContext = {
        profile: profile ? { age: profile.age, gender: profile.gender, conditions: profile.conditions } : null,
        vitals, waterIntake: water, sleepLogs: sleep, stepLogs: steps,
      };

      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(TRENDS_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token ?? ""}`,
        },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Analyze my health trends from the last 7-14 days. Identify any rising/falling patterns, concerning trends, and give me actionable suggestions." }],
          type: "trends",
          healthContext,
        }),
      });

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        toast.error(err.error || "Failed to analyze trends");
        setLoading(false);
        return;
      }

      const reader = resp.body!.getReader();
      const decoder = new TextDecoder();
      let textBuffer = "";
      let fullText = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        textBuffer += decoder.decode(value, { stream: true });

        let idx: number;
        while ((idx = textBuffer.indexOf("\n")) !== -1) {
          let line = textBuffer.slice(0, idx);
          textBuffer = textBuffer.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const parsed = JSON.parse(json);
            const c = parsed.choices?.[0]?.delta?.content;
            if (c) { fullText += c; setAnalysis(fullText); }
          } catch {
            textBuffer = line + "\n" + textBuffer;
            break;
          }
        }
      }
    } catch (e) {
      console.error(e);
      toast.error("Failed to analyze trends");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">AI Trend Detection</h1>
          <p className="text-muted-foreground">7-day health pattern analysis</p>
        </div>
        <Button onClick={analyzeTrends} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
          Analyze
        </Button>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-warning" />
        <p>Trend analysis is AI-generated. Consult a healthcare professional for medical concerns.</p>
      </div>

      {!analysis && !loading && (
        <Card className="border-0 shadow-sm">
          <CardContent className="flex flex-col items-center py-12 gap-4">
            <Activity className="h-16 w-16 text-primary/20" />
            <p className="text-muted-foreground text-center">Click "Analyze" to detect trends in your recent health data.</p>
            <p className="text-xs text-muted-foreground">Make sure you've tracked data for at least a few days for best results.</p>
          </CardContent>
        </Card>
      )}

      {(analysis || loading) && (
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              AI Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading && !analysis && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" /> Analyzing your data...
              </div>
            )}
            <div className="prose prose-sm max-w-none">
              <p className="whitespace-pre-wrap text-sm leading-relaxed">{analysis}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
