import { useState } from "react";
import { useVitals, VitalInput } from "@/hooks/useVitals";
import { useProfile } from "@/hooks/useProfile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { Plus, Heart, Activity, Thermometer, Droplets, Wind, Scale, Loader2, Trash2 } from "lucide-react";
import { format, subDays, subMonths, isAfter } from "date-fns";

function getRange(type: string, value: number): { label: string; color: string } {
  const ranges: Record<string, { normal: [number, number]; warning: [number, number] }> = {
    heart_rate: { normal: [60, 100], warning: [50, 120] },
    bp_systolic: { normal: [90, 120], warning: [80, 140] },
    bp_diastolic: { normal: [60, 80], warning: [50, 90] },
    blood_sugar: { normal: [70, 140], warning: [60, 180] },
    body_temperature: { normal: [36.1, 37.2], warning: [35.5, 38] },
    spo2: { normal: [95, 100], warning: [90, 100] },
  };
  const r = ranges[type];
  if (!r) return { label: "—", color: "bg-muted text-muted-foreground" };
  if (value >= r.normal[0] && value <= r.normal[1]) return { label: "Normal", color: "bg-success/15 text-success" };
  if (value >= r.warning[0] && value <= r.warning[1]) return { label: "Warning", color: "bg-warning/15 text-warning" };
  return { label: "Critical", color: "bg-destructive/15 text-destructive" };
}

const vitalCards = [
  { key: "heart_rate", label: "Heart Rate", unit: "bpm", icon: Heart, color: "#ef4444" },
  { key: "bp_systolic", label: "BP Systolic", unit: "mmHg", icon: Activity, color: "#3b82f6" },
  { key: "bp_diastolic", label: "BP Diastolic", unit: "mmHg", icon: Activity, color: "#6366f1" },
  { key: "blood_sugar", label: "Blood Sugar", unit: "mg/dL", icon: Droplets, color: "#f59e0b" },
  { key: "body_temperature", label: "Temperature", unit: "°C", icon: Thermometer, color: "#10b981" },
  { key: "spo2", label: "SpO2", unit: "%", icon: Wind, color: "#06b6d4" },
  { key: "weight_kg", label: "Weight", unit: "kg", icon: Scale, color: "#8b5cf6" },
];

export default function Vitals() {
  const { vitals, loading, addVital, deleteVital } = useVitals();
  const { profile } = useProfile();
  const [open, setOpen] = useState(false);
  const [period, setPeriod] = useState<"7d" | "30d" | "90d">("7d");
  const [form, setForm] = useState<Record<string, string>>({});

  const periodStart = period === "7d" ? subDays(new Date(), 7) : period === "30d" ? subDays(new Date(), 30) : subMonths(new Date(), 3);
  const filtered = vitals.filter((v) => isAfter(new Date(v.recorded_at), periodStart));

  const chartData = [...filtered].reverse().map((v) => ({
    date: format(new Date(v.recorded_at), "MMM d"),
    heart_rate: v.heart_rate,
    bp_systolic: v.bp_systolic,
    bp_diastolic: v.bp_diastolic,
    blood_sugar: v.blood_sugar,
    body_temperature: v.body_temperature,
    spo2: v.spo2,
    weight_kg: v.weight_kg,
  }));

  const latest = vitals[0];
  const bmi = profile?.height_cm && profile?.weight_kg
    ? (Number(profile.weight_kg) / Math.pow(Number(profile.height_cm) / 100, 2)).toFixed(1)
    : null;

  const handleSubmit = () => {
    const input: VitalInput = {
      recorded_at: new Date().toISOString(),
      heart_rate: form.heart_rate ? parseInt(form.heart_rate) : null,
      bp_systolic: form.bp_systolic ? parseInt(form.bp_systolic) : null,
      bp_diastolic: form.bp_diastolic ? parseInt(form.bp_diastolic) : null,
      blood_sugar: form.blood_sugar ? parseFloat(form.blood_sugar) : null,
      body_temperature: form.body_temperature ? parseFloat(form.body_temperature) : null,
      spo2: form.spo2 ? parseFloat(form.spo2) : null,
      weight_kg: form.weight_kg ? parseFloat(form.weight_kg) : null,
      notes: form.notes || null,
    };
    addVital(input);
    setForm({});
    setOpen(false);
  };

  if (loading) return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Vitals Tracking</h1>
          <p className="text-muted-foreground">Monitor your health metrics over time</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="mr-2 h-4 w-4" />Record Vitals</Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader><DialogTitle>Record New Vitals</DialogTitle></DialogHeader>
            <div className="grid grid-cols-2 gap-3 pt-2">
              {vitalCards.map((vc) => (
                <div key={vc.key} className="space-y-1">
                  <Label className="text-xs">{vc.label} ({vc.unit})</Label>
                  <Input type="number" step="any" placeholder={vc.unit} value={form[vc.key] || ""} onChange={(e) => setForm({ ...form, [vc.key]: e.target.value })} />
                </div>
              ))}
              <div className="col-span-2 space-y-1">
                <Label className="text-xs">Notes</Label>
                <Input placeholder="Optional notes..." value={form.notes || ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
              </div>
            </div>
            <Button onClick={handleSubmit} className="w-full mt-2">Save Vitals</Button>
          </DialogContent>
        </Dialog>
      </div>

      {/* Quick stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
        {vitalCards.map((vc) => {
          const val = latest ? (latest as any)[vc.key] : null;
          const range = val != null ? getRange(vc.key, val) : null;
          return (
            <Card key={vc.key} className="border-0 shadow-sm">
              <CardContent className="p-3">
                <div className="flex items-center gap-1.5 mb-1">
                  <vc.icon className="h-3.5 w-3.5" style={{ color: vc.color }} />
                  <span className="text-[10px] text-muted-foreground">{vc.label}</span>
                </div>
                <p className="text-base font-bold">{val != null ? val : "—"}</p>
                <span className="text-[10px] text-muted-foreground">{vc.unit}</span>
                {range && <Badge className={`mt-1 text-[9px] px-1.5 py-0 ${range.color}`} variant="secondary">{range.label}</Badge>}
              </CardContent>
            </Card>
          );
        })}
        {bmi && (
          <Card className="border-0 shadow-sm">
            <CardContent className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <Scale className="h-3.5 w-3.5 text-purple-500" />
                <span className="text-[10px] text-muted-foreground">BMI</span>
              </div>
              <p className="text-base font-bold">{bmi}</p>
              <span className="text-[10px] text-muted-foreground">kg/m²</span>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Charts */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Trends</CardTitle>
            <div className="flex gap-1">
              {(["7d", "30d", "90d"] as const).map((p) => (
                <Button key={p} variant={period === p ? "default" : "outline"} size="sm" className="text-xs h-7 px-2" onClick={() => setPeriod(p)}>
                  {p === "7d" ? "Week" : p === "30d" ? "Month" : "3 Months"}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {chartData.length === 0 ? (
            <p className="text-sm text-muted-foreground py-8 text-center">No data yet. Record your first vitals to see trends.</p>
          ) : (
            <Tabs defaultValue="heart_rate">
              <TabsList className="mb-4">
                <TabsTrigger value="heart_rate" className="text-xs">Heart Rate</TabsTrigger>
                <TabsTrigger value="bp" className="text-xs">Blood Pressure</TabsTrigger>
                <TabsTrigger value="blood_sugar" className="text-xs">Blood Sugar</TabsTrigger>
                <TabsTrigger value="spo2" className="text-xs">SpO2</TabsTrigger>
                <TabsTrigger value="weight" className="text-xs">Weight</TabsTrigger>
              </TabsList>

              <TabsContent value="heart_rate">
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Line type="monotone" dataKey="heart_rate" stroke="#ef4444" strokeWidth={2} dot={{ r: 3 }} name="Heart Rate (bpm)" /></LineChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="bp">
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Legend /><Line type="monotone" dataKey="bp_systolic" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} name="Systolic" /><Line type="monotone" dataKey="bp_diastolic" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} name="Diastolic" /></LineChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="blood_sugar">
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Line type="monotone" dataKey="blood_sugar" stroke="#f59e0b" strokeWidth={2} dot={{ r: 3 }} name="Blood Sugar (mg/dL)" /></LineChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="spo2">
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" fontSize={11} /><YAxis fontSize={11} domain={[85, 100]} /><Tooltip /><Line type="monotone" dataKey="spo2" stroke="#06b6d4" strokeWidth={2} dot={{ r: 3 }} name="SpO2 (%)" /></LineChart>
                </ResponsiveContainer>
              </TabsContent>
              <TabsContent value="weight">
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="date" fontSize={11} /><YAxis fontSize={11} /><Tooltip /><Line type="monotone" dataKey="weight_kg" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 3 }} name="Weight (kg)" /></LineChart>
                </ResponsiveContainer>
              </TabsContent>
            </Tabs>
          )}
        </CardContent>
      </Card>

      {/* Recent entries table */}
      {vitals.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Recent Entries</CardTitle><CardDescription>Last 10 recordings</CardDescription></CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 pr-3 font-medium text-muted-foreground">Date</th>
                    <th className="text-center py-2 px-2 font-medium text-muted-foreground">HR</th>
                    <th className="text-center py-2 px-2 font-medium text-muted-foreground">BP</th>
                    <th className="text-center py-2 px-2 font-medium text-muted-foreground">Sugar</th>
                    <th className="text-center py-2 px-2 font-medium text-muted-foreground">Temp</th>
                    <th className="text-center py-2 px-2 font-medium text-muted-foreground">SpO2</th>
                    <th className="text-center py-2 px-2 font-medium text-muted-foreground">Weight</th>
                    <th className="py-2 pl-2"></th>
                  </tr>
                </thead>
                <tbody>
                  {vitals.slice(0, 10).map((v) => (
                    <tr key={v.id} className="border-b last:border-0">
                      <td className="py-2 pr-3">{format(new Date(v.recorded_at), "MMM d, HH:mm")}</td>
                      <td className="text-center py-2 px-2">{v.heart_rate ?? "—"}</td>
                      <td className="text-center py-2 px-2">{v.bp_systolic && v.bp_diastolic ? `${v.bp_systolic}/${v.bp_diastolic}` : "—"}</td>
                      <td className="text-center py-2 px-2">{v.blood_sugar ?? "—"}</td>
                      <td className="text-center py-2 px-2">{v.body_temperature ?? "—"}</td>
                      <td className="text-center py-2 px-2">{v.spo2 ?? "—"}</td>
                      <td className="text-center py-2 px-2">{v.weight_kg ?? "—"}</td>
                      <td className="py-2 pl-2"><Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => deleteVital(v.id)}><Trash2 className="h-3 w-3 text-muted-foreground" /></Button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
