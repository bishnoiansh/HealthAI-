import { useState } from "react";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Utensils, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/health-ai`;

export default function Diet() {
  const { profile } = useProfile();
  const [plan, setPlan] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setPlan("");

    const context = profile ? {
      age: profile.age, gender: profile.gender, height_cm: profile.height_cm,
      weight_kg: profile.weight_kg, diet_type: profile.diet_type,
      activity_level: profile.activity_level, conditions: profile.conditions,
    } : {};

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token ?? ""}` },
        body: JSON.stringify({
          type: "chat",
          messages: [{ role: "user", content: `Generate a personalized daily meal plan with breakfast, lunch, dinner, and 2 snacks. Include calorie estimates per meal. Consider my profile data. Keep it practical and simple.` }],
          healthContext: context,
        }),
      });

      if (!resp.ok) { toast.error("Failed to generate"); setLoading(false); return; }

      const reader = resp.body!.getReader();
      const decoder = new TextDecoder();
      let buf = "";
      let full = "";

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
        <h1 className="text-2xl font-bold">Diet Plan</h1>
        <p className="text-muted-foreground">AI-generated meal plan based on your profile</p>
      </div>

      <Button onClick={generate} disabled={loading} className="w-full">
        {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Utensils className="h-4 w-4 mr-2" />}
        Generate Diet Plan
      </Button>

      {plan && (
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">🍽️ Your Personalized Plan</CardTitle></CardHeader>
          <CardContent><p className="whitespace-pre-wrap text-sm">{plan}</p></CardContent>
        </Card>
      )}

      <div className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-warning" />
        <p>This AI-generated plan is for informational purposes only. Consult a nutritionist for a personalized diet.</p>
      </div>
    </div>
  );
}
