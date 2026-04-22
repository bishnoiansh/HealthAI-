import { useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { useVitals } from "@/hooks/useVitals";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Loader2, Utensils, Dumbbell, Moon, Heart, Brain } from "lucide-react";
import { toast } from "sonner";

type Rec = { category: string; title: string; description: string; priority: string; impact_area: string };

const FUNC_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/health-ai`;

const catIcon: Record<string, React.ReactNode> = {
  diet: <Utensils className="h-4 w-4" />,
  exercise: <Dumbbell className="h-4 w-4" />,
  sleep: <Moon className="h-4 w-4" />,
  lifestyle: <Heart className="h-4 w-4" />,
  mental_health: <Brain className="h-4 w-4" />,
};

export default function Recommendations() {
  const { profile } = useProfile();
  const { vitals } = useVitals();
  const [recs, setRecs] = useState<Rec[]>([]);
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(FUNC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({
          messages: [{ role: "user", content: "Give me personalized health recommendations." }],
          type: "recommendations",
          healthContext: {
            age: profile?.age, gender: profile?.gender, weight_kg: profile?.weight_kg,
            height_cm: profile?.height_cm, activity_level: profile?.activity_level,
            conditions: profile?.conditions, diet_type: profile?.diet_type,
            sleep_hours: profile?.sleep_hours, latest_vitals: vitals?.[0] || null,
          },
        }),
      });
      if (!resp.ok) throw new Error("Failed");
      const data = await resp.json();
      setRecs(data.recommendations || []);
    } catch {
      toast.error("Failed to generate recommendations.");
    }
    setLoading(false);
  };

  const priorityColor = (p: string): "destructive" | "secondary" | "outline" =>
    p === "high" ? "destructive" : p === "medium" ? "secondary" : "outline";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><Sparkles className="h-6 w-6 text-primary" /> Personalized Recommendations</h1>
        <p className="text-muted-foreground">AI-tailored health suggestions just for you</p>
      </div>

      <Button onClick={generate} disabled={loading} className="gap-2">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        {recs.length ? "Refresh Recommendations" : "Get My Recommendations"}
      </Button>

      {recs.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {recs.map((r, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {catIcon[r.category] || <Heart className="h-4 w-4" />}
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-sm">{r.title}</CardTitle>
                    <p className="text-[10px] text-muted-foreground capitalize">{r.category}</p>
                  </div>
                  <Badge variant={priorityColor(r.priority)}>{r.priority}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{r.description}</p>
                <p className="text-xs text-primary mt-2">📈 Improves: {r.impact_area}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {!loading && recs.length === 0 && (
        <Card className="border-dashed"><CardContent className="py-12 text-center text-muted-foreground">
          <Sparkles className="h-12 w-12 mx-auto mb-3 opacity-30" />
          <p>Get personalized health recommendations based on your profile and vitals.</p>
        </CardContent></Card>
      )}
    </div>
  );
}
