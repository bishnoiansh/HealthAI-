import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Droplets, Plus, Minus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format, subDays } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const DAILY_TARGET = 8;

export default function Water() {
  const { user } = useAuth();
  const [todayGlasses, setTodayGlasses] = useState(0);
  const [weekData, setWeekData] = useState<{ date: string; glasses: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const today = format(new Date(), "yyyy-MM-dd");

  const fetchData = useCallback(async () => {
    if (!user) return;
    // Today's intake
    const { data: todayData } = await supabase
      .from("water_intake")
      .select("glasses")
      .eq("user_id", user.id)
      .eq("date", today);
    const total = (todayData as any[] | null)?.reduce((s: number, r: any) => s + r.glasses, 0) ?? 0;
    setTodayGlasses(total);

    // Week data
    const weekStart = format(subDays(new Date(), 6), "yyyy-MM-dd");
    const { data: week } = await supabase
      .from("water_intake")
      .select("date, glasses")
      .eq("user_id", user.id)
      .gte("date", weekStart)
      .order("date");

    const grouped: Record<string, number> = {};
    for (let i = 6; i >= 0; i--) {
      const d = format(subDays(new Date(), i), "yyyy-MM-dd");
      grouped[d] = 0;
    }
    (week as any[] | null)?.forEach((r: any) => { grouped[r.date] = (grouped[r.date] || 0) + r.glasses; });
    setWeekData(Object.entries(grouped).map(([date, glasses]) => ({ date: format(new Date(date), "EEE"), glasses })));
    setLoading(false);
  }, [user, today]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const addGlasses = async (count: number) => {
    if (!user) return;
    if (todayGlasses + count < 0) return;
    const { error } = await supabase.from("water_intake").insert({ user_id: user.id, date: today, glasses: count });
    if (error) { toast.error("Failed to log water"); return; }
    setTodayGlasses((p) => p + count);
    fetchData();
  };

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const pct = Math.min((todayGlasses / DAILY_TARGET) * 100, 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Water Intake</h1>
        <p className="text-muted-foreground">Stay hydrated throughout the day</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Today's Intake</CardTitle></CardHeader>
          <CardContent className="flex flex-col items-center gap-6">
            <div className="relative flex h-40 w-40 items-center justify-center">
              <svg className="absolute inset-0" viewBox="0 0 160 160">
                <circle cx="80" cy="80" r="70" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
                <circle cx="80" cy="80" r="70" fill="none" stroke="hsl(var(--info))" strokeWidth="8"
                  strokeDasharray={`${(pct / 100) * 440} 440`} strokeLinecap="round"
                  transform="rotate(-90 80 80)" className="transition-all duration-500" />
              </svg>
              <div className="text-center">
                <Droplets className="mx-auto h-6 w-6 text-info mb-1" />
                <p className="text-3xl font-bold">{todayGlasses}</p>
                <p className="text-xs text-muted-foreground">of {DAILY_TARGET} glasses</p>
              </div>
            </div>
            <Progress value={pct} className="h-2" />
            <div className="flex gap-3">
              <Button variant="outline" size="icon" onClick={() => addGlasses(-1)} disabled={todayGlasses <= 0}><Minus className="h-4 w-4" /></Button>
              <Button onClick={() => addGlasses(1)}><Plus className="mr-2 h-4 w-4" />Add Glass</Button>
              <Button variant="outline" onClick={() => addGlasses(2)}>+2</Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">This Week</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={weekData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="glasses" fill="hsl(var(--info))" radius={[4, 4, 0, 0]} name="Glasses" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
