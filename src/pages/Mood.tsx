import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const moods = [
  { emoji: "😄", label: "Great", value: "great" },
  { emoji: "🙂", label: "Good", value: "good" },
  { emoji: "😐", label: "Okay", value: "okay" },
  { emoji: "😔", label: "Low", value: "low" },
  { emoji: "😢", label: "Bad", value: "bad" },
];

export default function Mood() {
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState("");
  const [stress, setStress] = useState([5]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchLogs = async () => {
    if (!user) return;
    const { data } = await supabase
      .from("mood_logs")
      .select("*")
      .eq("user_id", user.id)
      .order("date", { ascending: false })
      .limit(7);
    setLogs(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchLogs(); }, [user]);

  const save = async () => {
    if (!user || !selectedMood) return;
    setSaving(true);
    const today = new Date().toISOString().split("T")[0];
    const existing = logs.find(l => l.date === today);

    if (existing) {
      await supabase.from("mood_logs").update({ mood: selectedMood, stress_level: stress[0], notes }).eq("id", existing.id);
    } else {
      await supabase.from("mood_logs").insert({ user_id: user.id, mood: selectedMood, stress_level: stress[0], notes });
    }
    toast.success("Mood logged!");
    setSaving(false);
    setSelectedMood("");
    setNotes("");
    fetchLogs();
  };

  const chartData = [...logs].reverse().map(l => ({
    date: new Date(l.date).toLocaleDateString("en", { weekday: "short" }),
    stress: l.stress_level,
    mood: moods.findIndex(m => m.value === l.mood) + 1,
  }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Mood Tracker</h1>
        <p className="text-muted-foreground">How are you feeling today?</p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-6 space-y-6">
          <div className="flex justify-center gap-4">
            {moods.map(m => (
              <button
                key={m.value}
                onClick={() => setSelectedMood(m.value)}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl transition-all ${selectedMood === m.value ? "bg-primary/10 ring-2 ring-primary scale-110" : "hover:bg-muted"}`}
              >
                <span className="text-3xl">{m.emoji}</span>
                <span className="text-xs text-muted-foreground">{m.label}</span>
              </button>
            ))}
          </div>

          <div>
            <p className="text-sm font-medium mb-2">Stress Level: {stress[0]}/10</p>
            <Slider value={stress} onValueChange={setStress} min={1} max={10} step={1} />
          </div>

          <Textarea placeholder="Any notes about your day..." value={notes} onChange={e => setNotes(e.target.value)} rows={2} />

          <Button onClick={save} disabled={saving || !selectedMood} className="w-full">
            {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Log Mood
          </Button>
        </CardContent>
      </Card>

      {chartData.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Weekly Stress Levels</CardTitle></CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="date" fontSize={12} />
                <YAxis domain={[0, 10]} fontSize={12} />
                <Tooltip />
                <Bar dataKey="stress" fill="hsl(var(--warning))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {logs.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Recent Entries</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {logs.map(l => (
              <div key={l.id} className="flex items-center justify-between p-2 rounded-lg bg-muted/50">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{moods.find(m => m.value === l.mood)?.emoji}</span>
                  <span className="text-sm">{new Date(l.date).toLocaleDateString()}</span>
                </div>
                <span className="text-xs text-muted-foreground">Stress: {l.stress_level}/10</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
