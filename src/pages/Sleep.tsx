import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Moon, Plus, Star, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { format, subDays } from "date-fns";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function SleepTracker() {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ date: format(new Date(), "yyyy-MM-dd"), sleep_time: "23:00", wake_time: "07:00", quality: 3, notes: "" });

  const fetchLogs = useCallback(async () => {
    if (!user) return;
    const { data } = await supabase.from("sleep_logs").select("*").eq("user_id", user.id).order("date", { ascending: false }).limit(30);
    setLogs(data ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchLogs(); }, [fetchLogs]);

  const calcDuration = (sleep: string, wake: string) => {
    const [sh, sm] = sleep.split(":").map(Number);
    const [wh, wm] = wake.split(":").map(Number);
    let diff = (wh * 60 + wm) - (sh * 60 + sm);
    if (diff < 0) diff += 24 * 60;
    return Math.round((diff / 60) * 10) / 10;
  };

  const handleSubmit = async () => {
    if (!user) return;
    const duration = calcDuration(form.sleep_time, form.wake_time);
    const { error } = await supabase.from("sleep_logs").insert({
      user_id: user.id,
      date: form.date,
      sleep_time: form.sleep_time,
      wake_time: form.wake_time,
      quality: form.quality,
      duration_hours: duration,
      notes: form.notes || null,
    });
    if (error) { toast.error("Failed to log sleep"); return; }
    toast.success("Sleep logged!");
    setOpen(false);
    fetchLogs();
  };

  const deleteSleep = async (id: string) => {
    await supabase.from("sleep_logs").delete().eq("id", id);
    setLogs((p) => p.filter((l) => l.id !== id));
  };

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  const weekData = [];
  for (let i = 6; i >= 0; i--) {
    const d = format(subDays(new Date(), i), "yyyy-MM-dd");
    const log = logs.find((l) => l.date === d);
    weekData.push({ day: format(subDays(new Date(), i), "EEE"), hours: log?.duration_hours ?? 0, quality: log?.quality ?? 0 });
  }

  const avgSleep = logs.length > 0 ? (logs.reduce((s, l) => s + (l.duration_hours || 0), 0) / logs.length).toFixed(1) : "—";
  const avgQuality = logs.length > 0 ? (logs.reduce((s, l) => s + (l.quality || 0), 0) / logs.length).toFixed(1) : "—";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Sleep Tracker</h1>
          <p className="text-muted-foreground">Track your sleep patterns</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button><Plus className="mr-2 h-4 w-4" />Log Sleep</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Log Sleep</DialogTitle></DialogHeader>
            <div className="space-y-4 pt-2">
              <div className="space-y-1"><Label>Date</Label><Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1"><Label>Sleep Time</Label><Input type="time" value={form.sleep_time} onChange={(e) => setForm({ ...form, sleep_time: e.target.value })} /></div>
                <div className="space-y-1"><Label>Wake Time</Label><Input type="time" value={form.wake_time} onChange={(e) => setForm({ ...form, wake_time: e.target.value })} /></div>
              </div>
              <div className="space-y-1">
                <Label>Quality (1-5)</Label>
                <div className="flex gap-1">
                  {[1, 2, 3, 4, 5].map((q) => (
                    <button key={q} onClick={() => setForm({ ...form, quality: q })} className="p-1">
                      <Star className={`h-6 w-6 ${q <= form.quality ? "fill-warning text-warning" : "text-muted-foreground"}`} />
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-1"><Label>Notes</Label><Input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Optional" /></div>
              <Button onClick={handleSubmit} className="w-full">Save</Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <Moon className="h-8 w-8 text-purple-500" />
            <div><p className="text-2xl font-bold">{avgSleep}</p><p className="text-xs text-muted-foreground">Avg Hours</p></div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <Star className="h-8 w-8 text-warning" />
            <div><p className="text-2xl font-bold">{avgQuality}</p><p className="text-xs text-muted-foreground">Avg Quality</p></div>
          </CardContent>
        </Card>
        <Card className="border-0 shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <Moon className="h-8 w-8 text-info" />
            <div><p className="text-2xl font-bold">{logs.length}</p><p className="text-xs text-muted-foreground">Total Logs</p></div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">This Week</CardTitle></CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={weekData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" fontSize={11} />
              <YAxis fontSize={11} />
              <Tooltip />
              <Bar dataKey="hours" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} name="Hours" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {logs.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Recent Logs</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-2">
              {logs.slice(0, 7).map((l) => (
                <div key={l.id} className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                  <div className="flex items-center gap-3">
                    <Moon className="h-4 w-4 text-purple-500" />
                    <div>
                      <p className="text-sm font-medium">{format(new Date(l.date), "MMM d, yyyy")}</p>
                      <p className="text-xs text-muted-foreground">{l.sleep_time} → {l.wake_time} · {l.duration_hours}h</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex">{[1, 2, 3, 4, 5].map((q) => <Star key={q} className={`h-3 w-3 ${q <= l.quality ? "fill-warning text-warning" : "text-muted"}`} />)}</div>
                    <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => deleteSleep(l.id)}><Trash2 className="h-3 w-3" /></Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
