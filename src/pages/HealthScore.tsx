import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Heart, Activity, Brain, Droplets, Moon, RefreshCw, Loader2, AlertTriangle, Sparkles } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ScoreItem {
  category: string;
  score: number;
  tip: string;
}

const iconMap: Record<string, any> = {
  "Sleep": Moon,
  "Activity": Activity,
  "Stress": Brain,
  "Hydration": Droplets,
  "Overall Wellness": Heart,
};

const colorMap: Record<string, string> = {
  "Sleep": "text-purple-500",
  "Activity": "text-primary",
  "Stress": "text-warning",
  "Hydration": "text-info",
  "Overall Wellness": "text-success",
};

function getScoreColor(score: number) {
  if (score >= 80) return "text-success";
  if (score >= 60) return "text-warning";
  return "text-destructive";
}

function getProgressColor(score: number) {
  if (score >= 80) return "[&>div]:bg-success";
  if (score >= 60) return "[&>div]:bg-warning";
  return "[&>div]:bg-destructive";
}

export default function HealthScore() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [scores, setScores] = useState<ScoreItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [generated, setGenerated] = useState(false);

  const generateScores = async () => {
    if (!user) return;
    setLoading(true);

    try {
      // Fetch recent vitals for context
      const { data: vitals } = await supabase
        .from("vitals")
        .select("*")
        .eq("user_id", user.id)
        .order("recorded_at", { ascending: false })
        .limit(7);

      const { data: waterData } = await supabase
        .from("water_intake")
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(7);

      const { data: sleepData } = await supabase
        .from("sleep_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(7);

      const { data: stepData } = await supabase
        .from("step_logs")
        .select("*")
        .eq("user_id", user.id)
        .order("date", { ascending: false })
        .limit(7);

      const healthContext = {
        profile: profile ? { age: profile.age, gender: profile.gender, height_cm: profile.height_cm, weight_kg: profile.weight_kg, activity_level: profile.activity_level, conditions: profile.conditions } : null,
        recentVitals: vitals,
        waterIntake: waterData,
        sleepLogs: sleepData,
        stepLogs: stepData,
      };

      const { data, error } = await supabase.functions.invoke("health-ai", {
        body: {
          messages: [{ role: "user", content: "Generate my health scores based on my recent data." }],
          type: "health_score",
          healthContext,
        },
      });

      if (error) throw error;
      if (data?.scores) {
        setScores(data.scores);
        setGenerated(true);
      } else {
        toast.error("Could not generate scores. Try adding more health data.");
      }
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || "Failed to generate health score");
    }
    setLoading(false);
  };

  const overallScore = scores.find((s) => s.category === "Overall Wellness")?.score;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Daily Health Score</h1>
          <p className="text-muted-foreground">AI-powered wellness assessment</p>
        </div>
        <Button onClick={generateScores} disabled={loading}>
          {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
          {generated ? "Refresh" : "Generate"}
        </Button>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-warning" />
        <p>Scores are AI-generated estimates based on your tracked data. Not a medical assessment.</p>
      </div>

      {!generated && !loading && (
        <Card className="border-0 shadow-sm">
          <CardContent className="flex flex-col items-center py-12 gap-4">
            <Sparkles className="h-16 w-16 text-primary/20" />
            <p className="text-muted-foreground text-center">Click "Generate" to get your AI-powered health score based on your tracked data.</p>
          </CardContent>
        </Card>
      )}

      {generated && (
        <>
          {overallScore != null && (
            <Card className="border-0 shadow-sm bg-primary/5">
              <CardContent className="flex items-center justify-center gap-6 py-8">
                <div className="relative flex h-32 w-32 items-center justify-center">
                  <svg className="absolute inset-0" viewBox="0 0 128 128">
                    <circle cx="64" cy="64" r="56" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                    <circle cx="64" cy="64" r="56" fill="none" stroke="hsl(var(--success))" strokeWidth="8"
                      strokeDasharray={`${(overallScore / 100) * 352} 352`} strokeLinecap="round"
                      transform="rotate(-90 64 64)" className="transition-all duration-700" />
                  </svg>
                  <div className="text-center">
                    <p className={`text-4xl font-bold ${getScoreColor(overallScore)}`}>{overallScore}</p>
                    <p className="text-[10px] text-muted-foreground">out of 100</p>
                  </div>
                </div>
                <div>
                  <h2 className="text-lg font-bold">Overall Wellness</h2>
                  <p className="text-sm text-muted-foreground max-w-xs">
                    {scores.find((s) => s.category === "Overall Wellness")?.tip}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {scores.filter((s) => s.category !== "Overall Wellness").map((item) => {
              const Icon = iconMap[item.category] || Heart;
              return (
                <Card key={item.category} className="border-0 shadow-sm">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <Icon className={`h-5 w-5 ${colorMap[item.category] || "text-primary"}`} />
                      <span className="text-xs font-medium">{item.category}</span>
                    </div>
                    <p className={`text-3xl font-bold ${getScoreColor(item.score)}`}>{item.score}</p>
                    <Progress value={item.score} className={`h-1.5 ${getProgressColor(item.score)}`} />
                    <p className="text-[10px] text-muted-foreground leading-relaxed">{item.tip}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
