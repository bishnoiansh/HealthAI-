import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Newspaper, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";

const CHAT_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/health-ai`;

export default function News() {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    setLoading(true);
    setContent("");

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const resp = await fetch(CHAT_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${session?.access_token ?? ""}` },
        body: JSON.stringify({
          type: "chat",
          messages: [{ role: "user", content: "Give me 5 interesting health tips and wellness facts for today. Include a 'Myth vs Fact' section with 2 common health myths debunked. Use emojis and keep it engaging. Format with clear headings." }],
        }),
      });

      if (!resp.ok) { toast.error("Failed to load"); setLoading(false); return; }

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
            if (c) { full += c; setContent(full); }
          } catch { buf = line + "\n" + buf; break; }
        }
      }
    } catch { toast.error("Connection error"); }
    setLoading(false);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Health News & Tips</h1>
          <p className="text-muted-foreground">AI-curated health information</p>
        </div>
        <Button onClick={generate} disabled={loading} variant="outline">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
        </Button>
      </div>

      {!content && !loading && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <Newspaper className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground mb-4">Get today's health tips and myth busters</p>
            <Button onClick={generate}>Load Health Tips</Button>
          </CardContent>
        </Card>
      )}

      {content && (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-6">
            <p className="whitespace-pre-wrap text-sm">{content}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
