import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { AlertTriangle, ImageIcon, Loader2, Send } from "lucide-react";
import { toast } from "sonner";

const FUNC_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/health-ai`;

export default function ImageAnalysis() {
  const [description, setDescription] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const analyze = async () => {
    if (!description.trim()) return;
    setLoading(true);
    setResult("");
    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(FUNC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token}` },
        body: JSON.stringify({
          messages: [{ role: "user", content: `Please analyze this medical observation: ${description}` }],
          type: "image_analysis",
        }),
      });

      if (!resp.ok) throw new Error("Failed");

      // Stream the response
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
          let line = buf.slice(0, idx);
          buf = buf.slice(idx + 1);
          if (line.endsWith("\r")) line = line.slice(0, -1);
          if (!line.startsWith("data: ")) continue;
          const json = line.slice(6).trim();
          if (json === "[DONE]") break;
          try {
            const p = JSON.parse(json);
            const c = p.choices?.[0]?.delta?.content;
            if (c) { full += c; setResult(full); }
          } catch { buf = line + "\n" + buf; break; }
        }
      }
    } catch {
      toast.error("Analysis failed. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><ImageIcon className="h-6 w-6 text-primary" /> Medical Image Analysis</h1>
        <p className="text-muted-foreground">Describe symptoms or conditions for AI-powered insights</p>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-destructive" />
        <p>⚠️ This tool provides <strong>general educational information only</strong>. It does NOT diagnose conditions. Always consult a qualified healthcare professional for proper diagnosis.</p>
      </div>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <Textarea
            placeholder="Describe what you see or your symptoms in detail. For example: 'I have a red, circular rash on my forearm about 2cm in diameter. It appeared 3 days ago and is slightly raised...'"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            disabled={loading}
          />
          <Button onClick={analyze} disabled={loading || !description.trim()} className="gap-2">
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            Analyze Description
          </Button>
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardContent className="pt-6">
            <p className="whitespace-pre-wrap text-sm">{result}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
