import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Trophy, Droplets, Footprints, Moon, Loader2 } from "lucide-react";
import { toast } from "sonner";

const CHALLENGES = [
  { key: "hydration_7", title: "7-Day Hydration Challenge", desc: "Drink 8 glasses of water daily for 7 days", icon: Droplets, days: 7, color: "text-info" },
  { key: "steps_7", title: "10K Steps Challenge", desc: "Walk 10,000 steps daily for 7 days", icon: Footprints, days: 7, color: "text-primary" },
  { key: "sleep_7", title: "Sleep Well Challenge", desc: "Get 7+ hours of sleep for 7 nights", icon: Moon, days: 7, color: "text-purple-500" },
  { key: "hydration_14", title: "14-Day Hydration Master", desc: "Drink 8 glasses daily for 14 days", icon: Droplets, days: 14, color: "text-info" },
];

export default function Challenges() {
  const { user } = useAuth();
  const [progress, setProgress] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProgress = async () => {
    if (!user) return;
    const { data } = await supabase.from("challenge_progress").select("*").eq("user_id", user.id);
    setProgress(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchProgress(); }, [user]);

  const startChallenge = async (key: string, days: number) => {
    if (!user) return;
    await supabase.from("challenge_progress").insert({ user_id: user.id, challenge_key: key, total_days: days });
    toast.success("Challenge started! 🎉");
    fetchProgress();
  };

  const incrementDay = async (id: string, currentDay: number, totalDays: number) => {
    const newDay = currentDay + 1;
    await supabase.from("challenge_progress").update({
      current_day: newDay,
      completed: newDay >= totalDays,
    }).eq("id", id);
    if (newDay >= totalDays) toast.success("Challenge completed! 🏆");
    else toast.success("Day logged!");
    fetchProgress();
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Health Challenges</h1>
        <p className="text-muted-foreground">Build healthy habits with fun challenges</p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {CHALLENGES.map(ch => {
          const p = progress.find(pr => pr.challenge_key === ch.key);
          const pct = p ? (p.current_day / p.total_days) * 100 : 0;

          return (
            <Card key={ch.key} className="border-0 shadow-sm">
              <CardContent className="p-5 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                    <ch.icon className={`h-5 w-5 ${ch.color}`} />
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{ch.title}</p>
                    <p className="text-xs text-muted-foreground">{ch.desc}</p>
                  </div>
                  {p?.completed && <Badge className="bg-success text-success-foreground">✓ Done</Badge>}
                </div>

                {p && !p.completed && (
                  <>
                    <Progress value={pct} className="h-2" />
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-muted-foreground">Day {p.current_day}/{p.total_days}</span>
                      <Button size="sm" variant="outline" onClick={() => incrementDay(p.id, p.current_day, p.total_days)}>
                        Log Today ✓
                      </Button>
                    </div>
                  </>
                )}

                {!p && (
                  <Button variant="outline" className="w-full" onClick={() => startChallenge(ch.key, ch.days)}>
                    <Trophy className="h-4 w-4 mr-2" /> Start Challenge
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
