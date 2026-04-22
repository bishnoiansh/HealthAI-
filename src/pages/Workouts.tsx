import { useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Dumbbell, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/health-ai`;

export default function Workouts() {
  const { profile } = useProfile();
  const [difficulty, setDifficulty] = useState("beginner");
  const [duration, setDuration] = useState("20");
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setPlan("");

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token ?? ""}` },
        body: JSON.stringify({
          type: "chat",
          messages: [{ role: "user", content: `Generate a ${duration}-minute ${difficulty} home workout routine. Include warm-up, main exercises (with sets/reps), and cool-down. Consider my profile data.` }],
          healthContext: profile ? { age: profile.age, gender: profile.gender, activity_level: profile.activity_level, conditions: profile.conditions } : {},
        }),
      });

      if (!resp.ok) { toast.error("Failed to generate"); setLoading(false); return; }

      const reader = resp.body!.getReader();
      const decoder = new TextDecoder();
      let buf = "", full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += decoder.decode(value, { stream: true });
        let idx: number;
        while ((idx = buf.indexOf("\n")) !== -1) {
          let line = buf.slice(0, idx); buf = buf.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const c = JSON.parse(json).choices?.[0]?.delta?.content;
            if (c) { full += c; setPlan(full); }
          } catch { buf = line + "\n" + buf; break; }
        }
      }
    } catch { toast.error("Connection error"); }
    setLoading(false);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Workout Plans</h1>
        <p className="text-muted-foreground">AI-generated home workouts</p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Difficulty</Label>
              <Select value={difficulty} onValueChange={setDifficulty}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="beginner">Beginner</SelectItem>
                  <SelectItem value="intermediate">Intermediate</SelectItem>
                  <SelectItem value="advanced">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Duration</Label>
              <Select value={duration} onValueChange={setDuration}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10 min</SelectItem>
                  <SelectItem value="20">20 min</SelectItem>
                  <SelectItem value="30">30 min</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <Button onClick={generate} disabled={loading} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Dumbbell className="h-4 w-4 mr-2" />}
            Generate Workout
          </Button>
        </CardContent>
      </Card>

      {plan && (
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">💪 Your Workout</CardTitle></CardHeader>
          <CardContent><p className="whitespace-pre-wrap text-sm">{plan}</p></CardContent>
        </Card>
      )}

      <div className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-warning" />
        <p>Consult a doctor before starting any exercise program, especially with pre-existing conditions.</p>
      </div>
    </div>
  );
}
