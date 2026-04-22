import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Heart, ArrowRight, ArrowLeft, Loader2, X } from "lucide-react";
import { toast } from "sonner";

const CONDITIONS = ["Diabetes", "Hypertension", "Asthma", "Heart Disease", "Thyroid", "Arthritis", "Obesity", "Cholesterol", "Other"];

export default function Onboarding() {
  const navigate = useNavigate();
  const { updateProfile } = useProfile();
  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    full_name: "",
    age: "",
    gender: "",
    height_cm: "",
    weight_kg: "",
    activity_level: "",
    sleep_hours: "",
    diet_type: "",
    conditions: [] as string[],
    emergency_contact_name: "",
    emergency_contact_phone: "",
    emergency_contact_relationship: "",
  });

  const update = (key: string, value: string) => setForm((prev) => ({ ...prev, [key]: value }));

  const toggleCondition = (c: string) => {
    setForm((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(c) ? prev.conditions.filter((x) => x !== c) : [...prev.conditions, c],
    }));
  };

  const handleFinish = async () => {
    setSaving(true);
    const { error } = await updateProfile({
      full_name: form.full_name || null,
      age: form.age ? parseInt(form.age) : null,
      gender: form.gender || null,
      height_cm: form.height_cm ? parseFloat(form.height_cm) : null,
      weight_kg: form.weight_kg ? parseFloat(form.weight_kg) : null,
      activity_level: form.activity_level || null,
      sleep_hours: form.sleep_hours ? parseFloat(form.sleep_hours) : null,
      diet_type: form.diet_type || null,
      conditions: form.conditions,
      emergency_contact_name: form.emergency_contact_name || null,
      emergency_contact_phone: form.emergency_contact_phone || null,
      emergency_contact_relationship: form.emergency_contact_relationship || null,
      onboarding_completed: true,
    });
    setSaving(false);
    if (error) { toast.error("Failed to save profile"); return; }
    toast.success("Profile saved! Welcome aboard.");
    navigate("/");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-8">
      <div className="w-full max-w-lg space-y-6">
        <div className="flex flex-col items-center space-y-2">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary">
            <Heart className="h-6 w-6 text-primary-foreground" />
          </div>
          <h1 className="text-xl font-bold">Let's set up your health profile</h1>
          <div className="flex gap-1.5">
            {[1, 2, 3].map((s) => (
              <div key={s} className={`h-2 w-12 rounded-full transition-colors ${s <= step ? "bg-primary" : "bg-muted"}`} />
            ))}
          </div>
        </div>

        <Card className="shadow-lg border-0">
          {step === 1 && (
            <>
              <CardHeader><CardTitle>Basic Info</CardTitle><CardDescription>Tell us about yourself</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Full Name</Label><Input value={form.full_name} onChange={(e) => update("full_name", e.target.value)} placeholder="John Doe" /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Age</Label><Input type="number" value={form.age} onChange={(e) => update("age", e.target.value)} placeholder="25" /></div>
                  <div className="space-y-2">
                    <Label>Gender</Label>
                    <Select value={form.gender} onValueChange={(v) => update("gender", v)}>
                      <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent><SelectItem value="male">Male</SelectItem><SelectItem value="female">Female</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2"><Label>Height (cm)</Label><Input type="number" value={form.height_cm} onChange={(e) => update("height_cm", e.target.value)} placeholder="170" /></div>
                  <div className="space-y-2"><Label>Weight (kg)</Label><Input type="number" value={form.weight_kg} onChange={(e) => update("weight_kg", e.target.value)} placeholder="70" /></div>
                </div>
              </CardContent>
            </>
          )}

          {step === 2 && (
            <>
              <CardHeader><CardTitle>Lifestyle</CardTitle><CardDescription>Help us personalize your experience</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Activity Level</Label>
                  <Select value={form.activity_level} onValueChange={(v) => update("activity_level", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent><SelectItem value="sedentary">Sedentary</SelectItem><SelectItem value="light">Light</SelectItem><SelectItem value="moderate">Moderate</SelectItem><SelectItem value="active">Active</SelectItem><SelectItem value="very_active">Very Active</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-2"><Label>Average Sleep (hours/night)</Label><Input type="number" step="0.5" value={form.sleep_hours} onChange={(e) => update("sleep_hours", e.target.value)} placeholder="7" /></div>
                <div className="space-y-2">
                  <Label>Diet Type</Label>
                  <Select value={form.diet_type} onValueChange={(v) => update("diet_type", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent><SelectItem value="vegetarian">Vegetarian</SelectItem><SelectItem value="non-vegetarian">Non-Vegetarian</SelectItem><SelectItem value="vegan">Vegan</SelectItem><SelectItem value="keto">Keto</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Existing Conditions (optional)</Label>
                  <div className="flex flex-wrap gap-2">
                    {CONDITIONS.map((c) => (
                      <Badge key={c} variant={form.conditions.includes(c) ? "default" : "outline"} className="cursor-pointer" onClick={() => toggleCondition(c)}>
                        {c} {form.conditions.includes(c) && <X className="ml-1 h-3 w-3" />}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </>
          )}

          {step === 3 && (
            <>
              <CardHeader><CardTitle>Emergency Contact</CardTitle><CardDescription>In case of emergency</CardDescription></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2"><Label>Contact Name</Label><Input value={form.emergency_contact_name} onChange={(e) => update("emergency_contact_name", e.target.value)} placeholder="Jane Doe" /></div>
                <div className="space-y-2"><Label>Phone Number</Label><Input value={form.emergency_contact_phone} onChange={(e) => update("emergency_contact_phone", e.target.value)} placeholder="+1 234 567 8900" /></div>
                <div className="space-y-2">
                  <Label>Relationship</Label>
                  <Select value={form.emergency_contact_relationship} onValueChange={(v) => update("emergency_contact_relationship", v)}>
                    <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                    <SelectContent><SelectItem value="spouse">Spouse</SelectItem><SelectItem value="parent">Parent</SelectItem><SelectItem value="sibling">Sibling</SelectItem><SelectItem value="friend">Friend</SelectItem><SelectItem value="other">Other</SelectItem></SelectContent>
                  </Select>
                </div>
              </CardContent>
            </>
          )}

          <div className="flex justify-between p-6 pt-0">
            {step > 1 ? (
              <Button variant="outline" onClick={() => setStep(step - 1)}><ArrowLeft className="mr-2 h-4 w-4" />Back</Button>
            ) : <div />}
            {step < 3 ? (
              <Button onClick={() => setStep(step + 1)}>Next<ArrowRight className="ml-2 h-4 w-4" /></Button>
            ) : (
              <Button onClick={handleFinish} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Complete Setup
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}
