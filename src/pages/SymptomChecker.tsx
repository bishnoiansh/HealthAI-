import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ClipboardList, AlertTriangle, Loader2, Search, ShieldCheck, Activity, Stethoscope } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const SYMPTOMS_LIST = [
  "Headache", "Fever", "Cough", "Sore Throat", "Fatigue", "Nausea",
  "Dizziness", "Body Aches", "Shortness of Breath", "Chest Pain",
  "Stomach Pain", "Diarrhea", "Runny Nose", "Sneezing", "Joint Pain",
  "Back Pain", "Skin Rash", "Insomnia", "Loss of Appetite", "Anxiety",
  "Palpitations", "Bloating", "Constipation", "Eye Strain", "Ear Pain",
];

interface SymptomResult {
  causes: { name: string; description: string }[];
  severity: "Low" | "Medium" | "High";
  recommendation: "rest" | "monitor" | "consult doctor";
  summary: string;
}

const severityColors = {
  Low: "bg-success/15 text-success",
  Medium: "bg-warning/15 text-warning",
  High: "bg-destructive/15 text-destructive",
};

const recommendationLabels = {
  rest: { text: "Rest & self-care", icon: ShieldCheck, color: "text-success" },
  monitor: { text: "Monitor symptoms", icon: Activity, color: "text-warning" },
  "consult doctor": { text: "Consult a doctor", icon: Stethoscope, color: "text-destructive" },
};

export default function SymptomChecker() {
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<SymptomResult | null>(null);
  const [loading, setLoading] = useState(false);

  const toggle = (s: string) => {
    setSelected((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  };

  const checkSymptoms = async () => {
    if (selected.length === 0) { toast.error("Please select at least one symptom"); return; }
    setLoading(true);
    setResult(null);

    try {
      const { data, error } = await supabase.functions.invoke("health-ai", {
        body: {
          messages: [{ role: "user", content: `I am experiencing these symptoms: ${selected.join(", ")}. Please analyze them.` }],
          type: "symptoms",
        },
      });

      if (error) throw error;
      if (data?.causes) {
        setResult(data);
      } else {
        toast.error("Could not analyze symptoms. Please try again.");
      }
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || "Failed to analyze symptoms");
    }
    setLoading(false);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Symptom Checker</h1>
        <p className="text-muted-foreground">Select your symptoms for AI-powered general guidance</p>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-warning" />
        <p>⚠️ This is <strong>NOT a medical diagnosis</strong>. Results are general information only. Always consult a healthcare professional for medical concerns.</p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">Select Your Symptoms</CardTitle>
          <CardDescription>Choose all that apply</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-4">
            {SYMPTOMS_LIST.map((s) => (
              <Badge key={s} variant={selected.includes(s) ? "default" : "outline"} className="cursor-pointer text-xs px-3 py-1.5"
                onClick={() => toggle(s)}>
                {s}
              </Badge>
            ))}
          </div>
          {selected.length > 0 && (
            <p className="text-xs text-muted-foreground mb-3">Selected: {selected.join(", ")}</p>
          )}
          <Button onClick={checkSymptoms} disabled={loading || selected.length === 0} className="w-full">
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
            Analyze Symptoms
          </Button>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">Severity Level</p>
                <Badge className={`text-sm px-3 py-1 ${severityColors[result.severity]}`}>{result.severity}</Badge>
              </CardContent>
            </Card>
            <Card className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-xs text-muted-foreground mb-1">Recommendation</p>
                <div className="flex items-center gap-2">
                  {(() => {
                    const rec = recommendationLabels[result.recommendation];
                    return (
                      <>
                        <rec.icon className={`h-5 w-5 ${rec.color}`} />
                        <span className="text-sm font-medium">{rec.text}</span>
                      </>
                    );
                  })()}
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-0 shadow-sm">
            <CardHeader><CardTitle className="text-base">Possible Causes</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              {result.causes.map((cause, i) => (
                <div key={i} className="rounded-lg bg-muted/50 p-3">
                  <p className="text-sm font-medium">{cause.name}</p>
                  <p className="text-xs text-muted-foreground mt-1">{cause.description}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card className="border-0 shadow-sm">
            <CardContent className="p-4">
              <p className="text-sm">{result.summary}</p>
            </CardContent>
          </Card>

          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Disclaimer</AlertTitle>
            <AlertDescription className="text-xs">
              This analysis is AI-generated and for informational purposes only. It is not a medical diagnosis. 
              If symptoms persist or worsen, please consult a qualified healthcare professional immediately.
            </AlertDescription>
          </Alert>
        </div>
      )}
    </div>
  );
}
