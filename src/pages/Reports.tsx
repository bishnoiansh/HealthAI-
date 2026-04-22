import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, Loader2, Download } from "lucide-react";
import { toast } from "sonner";

export default function Reports() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() - 7);
    return d.toISOString().split("T")[0];
  });
  const [endDate, setEndDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [report, setReport] = useState<any>(null);

  const generateReport = async () => {
    if (!user) return;
    setLoading(true);

    const [vitalsRes, waterRes, sleepRes, stepsRes] = await Promise.all([
      supabase.from("vitals").select("*").eq("user_id", user.id).gte("recorded_at", startDate).lte("recorded_at", endDate + "T23:59:59").order("recorded_at"),
      supabase.from("water_intake").select("*").eq("user_id", user.id).gte("date", startDate).lte("date", endDate).order("date"),
      supabase.from("sleep_logs").select("*").eq("user_id", user.id).gte("date", startDate).lte("date", endDate).order("date"),
      supabase.from("step_logs").select("*").eq("user_id", user.id).gte("date", startDate).lte("date", endDate).order("date"),
    ]);

    const vitals = vitalsRes.data || [];
    const water = waterRes.data || [];
    const sleep = sleepRes.data || [];
    const steps = stepsRes.data || [];

    const avgHR = vitals.filter(v => v.heart_rate).reduce((a, v) => a + (v.heart_rate || 0), 0) / (vitals.filter(v => v.heart_rate).length || 1);
    const avgWater = water.reduce((a, w) => a + w.glasses, 0) / (water.length || 1);
    const avgSleep = sleep.filter(s => s.duration_hours).reduce((a, s) => a + (s.duration_hours || 0), 0) / (sleep.filter(s => s.duration_hours).length || 1);
    const avgSteps = steps.reduce((a, s) => a + s.steps, 0) / (steps.length || 1);

    setReport({
      period: `${startDate} to ${endDate}`,
      vitalsCount: vitals.length,
      avgHeartRate: Math.round(avgHR),
      avgWaterGlasses: avgWater.toFixed(1),
      avgSleepHours: avgSleep.toFixed(1),
      avgDailySteps: Math.round(avgSteps),
      totalEntries: vitals.length + water.length + sleep.length + steps.length,
    });

    setLoading(false);
    toast.success("Report generated!");
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Health Reports</h1>
        <p className="text-muted-foreground">Generate summaries of your health data</p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardHeader><CardTitle className="text-base">Select Date Range</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><Label>Start Date</Label><Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} /></div>
            <div><Label>End Date</Label><Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} /></div>
          </div>
          <Button onClick={generateReport} disabled={loading} className="w-full">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <FileText className="h-4 w-4 mr-2" />}
            Generate Report
          </Button>
        </CardContent>
      </Card>

      {report && (
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">📋 Health Summary</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <p className="text-muted-foreground">Period: {report.period}</p>
              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-muted-foreground text-xs">Avg Heart Rate</p>
                  <p className="text-xl font-bold">{report.avgHeartRate || "—"} <span className="text-xs font-normal">bpm</span></p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-muted-foreground text-xs">Avg Water Intake</p>
                  <p className="text-xl font-bold">{report.avgWaterGlasses} <span className="text-xs font-normal">glasses/day</span></p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-muted-foreground text-xs">Avg Sleep</p>
                  <p className="text-xl font-bold">{report.avgSleepHours} <span className="text-xs font-normal">hrs/night</span></p>
                </div>
                <div className="p-3 rounded-lg bg-muted/50">
                  <p className="text-muted-foreground text-xs">Avg Daily Steps</p>
                  <p className="text-xl font-bold">{report.avgDailySteps.toLocaleString()}</p>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">Total entries analyzed: {report.totalEntries}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
