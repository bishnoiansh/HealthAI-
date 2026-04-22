import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Footprints, Plus, Flame, Target, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { format, subDays } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const DAILY_TARGET = 10000;

export default function Steps() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ date: format(new Date(), "yyyy-MM-dd"), steps: "" });
  const today = format(new Date(), "yyyy-MM-dd");

  const fetchLogs = useCallback(async () => {
    if (!user) return;
    const start = format(subDays(new Date(), 30), "yyyy-MM-dd");
    const { data } = await supabase.from("step_logs").select("*").eq("user_id", user.id).gte("date", start).order("date", { ascending: false });
    setLogs(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const handleSubmit = async () => {
    if (!user || !form.steps) return;
    const steps = parseInt(form.steps);
    const cals = Math.round(steps * 0.04);
    const { error } = await supabase.from("step_logs").insert({ user_id: user.id, date: form.date, steps, calories_burned: cals });
    if (error) { toast.error("Failed to log steps"); return; }
    toast.success("Steps logged!");
    setOpen(false);
    setForm({ date: format(new Date(), "yyyy-MM-dd"), steps: "" });
    fetchLogs();
  };

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const todayLog = logs.find((l) => l.date === today);
  const todaySteps = todayLog?.steps ?? 0;
  const todayCals = todayLog?.calories_burned ?? 0;
  const pct = Math.min((todaySteps / DAILY_TARGET) * 100, 100);

  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const d = format(subDays(new Date(), i), "yyyy-MM-dd");
    const log = logs.find((l) => l.date === d);
    weekData.push({ day: format(subDays(new Date(), i), "EEE"), steps: log?.steps ?? 0 });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Step Counter</h1>
          <p className="text-muted-foreground">Track your daily steps and calories</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Log Steps</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Log Steps</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1"><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
              <div className="space-y-1"><Label>Steps</Label><Input type="number" value={form.steps} onChange={(e) => setForm({ ...form, steps: e.target.value })} placeholder="e.g. 8500" /></div>
              <Button onClick={handleSubmit} className="w-full">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Today's Progress</CardTitle></CardHeader>
          <CardContent className="flex flex-col items-center gap-4">
            <div className="relative flex h-44 w-44 items-center justify-center">
              <svg className="absolute inset-0" viewBox="0 0 176 176">
                <circle cx="88" cy="88" r="78" fill="none" stroke="hsl(var(--muted))" strokeWidth="10" />
                <circle cx="88" cy="88" r="78" fill="none" stroke="hsl(var(--primary))" strokeWidth="10"
                  strokeDasharray={`${(pct / 100) * 490} 490`} strokeLinecap="round"
                  transform="rotate(-90 88 88)" className="transition-all duration-500" />
              </svg>
              <div className="text-center">
                <Footprints className="mx-auto h-6 w-6 text-primary mb-1" />
                <p className="text-3xl font-bold">{todaySteps.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground">of {DAILY_TARGET.toLocaleString()}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full">
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3">
                <Target className="h-5 w-5 text-primary" />
                <div><p className="text-sm font-bold">{Math.round(pct)}%</p><p className="text-[10px] text-muted-foreground">Goal</p></div>
              </div>
              <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3">
                <Flame className="h-5 w-5 text-destructive" />
                <div><p className="text-sm font-bold">{todayCals}</p><p className="text-[10px] text-muted-foreground">kcal burned</p></div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">This Week</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={weekData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip />
                <Bar dataKey="steps" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Steps" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
