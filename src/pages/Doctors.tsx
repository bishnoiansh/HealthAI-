import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Stethoscope, Calendar, Clock, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";

const MOCK_DOCTORS = [
  { name: "Dr. Sarah Chen", specialty: "General Physician", available: true },
  { name: "Dr. Raj Patel", specialty: "Cardiologist", available: true },
  { name: "Dr. Emily Watson", specialty: "Nutritionist", available: false },
  { name: "Dr. James Kim", specialty: "Orthopedic", available: true },
  { name: "Dr. Maria Garcia", specialty: "Dermatologist", available: true },
];

export default function Doctors() {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ doctor_name: "", specialty: "", date: "", time: "" });

  const fetchAppointments = async () => {
    if (!user) return;
    const { data } = await supabase.from("doctor_appointments").select("*").eq("user_id", user.id).order("appointment_date", { ascending: true });
    setAppointments(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchAppointments(); }, [user]);

  const book = async () => {
    if (!user || !form.doctor_name || !form.date || !form.time) return;
    setSaving(true);
    await supabase.from("doctor_appointments").insert({
      user_id: user.id, doctor_name: form.doctor_name, specialty: form.specialty,
      appointment_date: form.date, appointment_time: form.time,
    });
    toast.success("Appointment booked!");
    setForm({ doctor_name: "", specialty: "", date: "", time: "" });
    setOpen(false);
    setSaving(false);
    fetchAppointments();
  };

  const cancel = async (id: string) => {
    await supabase.from("doctor_appointments").update({ status: "cancelled" }).eq("id", id);
    toast.success("Appointment cancelled");
    fetchAppointments();
  };

  const selectDoctor = (doc: typeof MOCK_DOCTORS[0]) => {
    setForm(f => ({ ...f, doctor_name: doc.name, specialty: doc.specialty }));
    setOpen(true);
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Doctors</h1>
          <p className="text-muted-foreground">Browse doctors and book appointments</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {MOCK_DOCTORS.map(doc => (
          <Card key={doc.name} className="border-0 shadow-sm">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <Stethoscope className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{doc.name}</p>
                  <p className="text-xs text-muted-foreground">{doc.specialty}</p>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <Badge variant={doc.available ? "default" : "secondary"}>
                  {doc.available ? "Available" : "Unavailable"}
                </Badge>
                <Button size="sm" disabled={!doc.available} onClick={() => selectDoctor(doc)}>
                  Book
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Book Appointment</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">{form.doctor_name} — {form.specialty}</p>
            <div><Label>Date</Label><Input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} /></div>
            <div><Label>Time</Label><Input type="time" value={form.time} onChange={e => setForm(f => ({ ...f, time: e.target.value }))} /></div>
            <Button onClick={book} disabled={saving || !form.date || !form.time} className="w-full">
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Calendar className="h-4 w-4 mr-2" />}
              Confirm Booking
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {appointments.length > 0 && (
        <Card className="border-0 shadow-sm">
          <CardHeader><CardTitle className="text-base">Your Appointments</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {appointments.map(a => (
              <div key={a.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div>
                  <p className="font-medium text-sm">{a.doctor_name}</p>
                  <p className="text-xs text-muted-foreground flex items-center gap-2">
                    <Calendar className="h-3 w-3" /> {a.appointment_date}
                    <Clock className="h-3 w-3" /> {a.appointment_time}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={a.status === "cancelled" ? "destructive" : "default"}>{a.status}</Badge>
                  {a.status === "scheduled" && (
                    <Button variant="ghost" size="sm" onClick={() => cancel(a.id)}>
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <p className="text-xs text-muted-foreground text-center">This is a simulated booking system for demonstration purposes.</p>
    </div>
  );
}
