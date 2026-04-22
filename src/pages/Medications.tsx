import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Pill, Plus, Trash2, Loader2, Clock } from "lucide-react";
import { toast } from "sonner";

export default function Medications() {
  const { user } = useAuth();
  const [meds, setMeds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", dosage: "", frequency: "daily", times: "" });

  const fetchMeds = async () => {
    if (!user) return;
    const { data } = await supabase.from("medications").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    setMeds(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchMeds(); }, [user]);

  const addMed = async () => {
    if (!user || !form.name) return;
    setSaving(true);
    const times = form.times.split(",").map(t => t.trim()).filter(Boolean);
    await supabase.from("medications").insert({
      user_id: user.id, name: form.name, dosage: form.dosage || null,
      frequency: form.frequency, times,
    });
    toast.success("Medication added!");
    setForm({ name: "", dosage: "", frequency: "daily", times: "" });
    setOpen(false);
    setSaving(false);
    fetchMeds();
  };

  const deleteMed = async (id: string) => {
    await supabase.from("medications").delete().eq("id", id);
    toast.success("Medication removed");
    fetchMeds();
  };

  const toggleActive = async (id: string, active: boolean) => {
    await supabase.from("medications").update({ active: !active }).eq("id", id);
    fetchMeds();
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Medications</h1>
          <p className="text-muted-foreground">Track your medications and schedule</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button><Plus className="h-4 w-4 mr-2" /> Add Medication</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Add Medication</DialogTitle></DialogHeader>
            <div className="space-y-4">
              <div><Label>Name</Label><Input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g., Metformin" /></div>
              <div><Label>Dosage</Label><Input value={form.dosage} onChange={e => setForm(f => ({ ...f, dosage: e.target.value }))} placeholder="e.g., 500mg" /></div>
              <div>
                <Label>Frequency</Label>
                <Select value={form.frequency} onValueChange={v => setForm(f => ({ ...f, frequency: v }))}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily</SelectItem>
                    <SelectItem value="twice_daily">Twice Daily</SelectItem>
                    <SelectItem value="weekly">Weekly</SelectItem>
                    <SelectItem value="as_needed">As Needed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Times (comma-separated)</Label><Input value={form.times} onChange={e => setForm(f => ({ ...f, times: e.target.value }))} placeholder="8:00 AM, 8:00 PM" /></div>
              <Button onClick={addMed} disabled={saving || !form.name} className="w-full">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Save
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {meds.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <Pill className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground">No medications added yet</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {meds.map(med => (
            <Card key={med.id} className={`border-0 shadow-sm ${!med.active ? "opacity-50" : ""}`}>
              <CardContent className="p-4 flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Pill className="h-5 w-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-medium">{med.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {med.dosage && <span>{med.dosage}</span>}
                    <span>•</span>
                    <span>{med.frequency.replace("_", " ")}</span>
                    {med.times?.length > 0 && (
                      <>
                        <span>•</span>
                        <Clock className="h-3 w-3" />
                        <span>{med.times.join(", ")}</span>
                      </>
                    )}
                  </div>
                </div>
                <Badge variant={med.active ? "default" : "secondary"} className="cursor-pointer" onClick={() => toggleActive(med.id, med.active)}>
                  {med.active ? "Active" : "Paused"}
                </Badge>
                <Button variant="ghost" size="icon" onClick={() => deleteMed(med.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
