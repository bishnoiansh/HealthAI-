import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAdminCheck } from "@/hooks/useAdminCheck";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import { Loader2, Plus, Pencil, Trash2, ShieldAlert, Database, Users, Activity, Droplets, Moon, Footprints, Brain, Pill, Stethoscope, Trophy, MessageSquare, AlertCircle } from "lucide-react";
import { Navigate } from "react-router-dom";

type TableName = "profiles" | "vitals" | "water_intake" | "sleep_logs" | "step_logs" | "mood_logs" | "medications" | "doctor_appointments" | "challenge_progress" | "community_posts" | "sos_events" | "user_roles";

const TABLE_CONFIG: { name: TableName; label: string; icon: any; editable: string[]; }[] = [
  { name: "profiles", label: "Profiles", icon: Users, editable: ["full_name", "age", "gender", "height_cm", "weight_kg", "activity_level", "sleep_hours", "diet_type", "onboarding_completed"] },
  { name: "user_roles", label: "User Roles", icon: ShieldAlert, editable: ["role"] },
  { name: "vitals", label: "Vitals", icon: Activity, editable: ["heart_rate", "bp_systolic", "bp_diastolic", "blood_sugar", "body_temperature", "spo2", "weight_kg", "notes"] },
  { name: "water_intake", label: "Water Intake", icon: Droplets, editable: ["glasses", "date"] },
  { name: "sleep_logs", label: "Sleep Logs", icon: Moon, editable: ["sleep_time", "wake_time", "quality", "duration_hours", "notes", "date"] },
  { name: "step_logs", label: "Step Logs", icon: Footprints, editable: ["steps", "calories_burned", "date"] },
  { name: "mood_logs", label: "Mood Logs", icon: Brain, editable: ["mood", "stress_level", "notes", "date"] },
  { name: "medications", label: "Medications", icon: Pill, editable: ["name", "dosage", "frequency", "active", "notes"] },
  { name: "doctor_appointments", label: "Appointments", icon: Stethoscope, editable: ["doctor_name", "specialty", "appointment_date", "appointment_time", "status", "notes"] },
  { name: "challenge_progress", label: "Challenges", icon: Trophy, editable: ["challenge_key", "current_day", "total_days", "completed"] },
  { name: "community_posts", label: "Community Posts", icon: MessageSquare, editable: ["content", "likes"] },
  { name: "sos_events", label: "SOS Events", icon: AlertCircle, editable: [] },
];

function AdminTableView({ config, userNames }: { config: typeof TABLE_CONFIG[0]; userNames: Record<string, string> }) {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editRow, setEditRow] = useState<any | null>(null);
  const [editValues, setEditValues] = useState<Record<string, any>>({});
  const [dialogOpen, setDialogOpen] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    const { data, error } = await supabase.from(config.name).select("*").order("created_at" in (rows[0] || {}) ? "created_at" : "id", { ascending: false }).limit(100);
    if (error) {
      const { data: d2 } = await supabase.from(config.name).select("*").limit(100);
      setRows(d2 || []);
    } else {
      setRows(data || []);
    }
    setLoading(false);
  };

  useEffect(() => { fetchData(); }, [config.name]);

  const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
  // Insert "user_name" column right after "user_id" if the table has user_id
  const displayColumns = columns.includes("user_id")
    ? columns.reduce<string[]>((acc, col) => {
        acc.push(col);
        if (col === "user_id") acc.push("__user_name__");
        return acc;
      }, [])
    : columns;

  const handleEdit = (row: any) => {
    setEditRow(row);
    const vals: Record<string, any> = {};
    config.editable.forEach(col => { vals[col] = row[col] ?? ""; });
    setEditValues(vals);
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editRow) return;
    const updates: Record<string, any> = {};
    config.editable.forEach(col => {
      const val = editValues[col];
      if (val === "" || val === undefined) {
        updates[col] = null;
      } else if (["age", "heart_rate", "bp_systolic", "bp_diastolic", "quality", "steps", "stress_level", "glasses", "current_day", "total_days", "likes"].includes(col)) {
        updates[col] = parseInt(val);
      } else if (["height_cm", "weight_kg", "blood_sugar", "body_temperature", "spo2", "duration_hours", "calories_burned", "sleep_hours"].includes(col)) {
        updates[col] = parseFloat(val);
      } else if (["active", "completed", "onboarding_completed"].includes(col)) {
        updates[col] = val === "true" || val === true;
      } else {
        updates[col] = val;
      }
    });

    const { error } = await supabase.from(config.name).update(updates).eq("id", editRow.id);
    if (error) {
      toast({ title: "Error updating", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Updated successfully" });
      setDialogOpen(false);
      fetchData();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this record?")) return;
    const { error } = await supabase.from(config.name).delete().eq("id", id);
    if (error) {
      toast({ title: "Error deleting", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Deleted successfully" });
      fetchData();
    }
  };

  const formatCell = (value: any) => {
    if (value === null || value === undefined) return <span className="text-muted-foreground italic">null</span>;
    if (typeof value === "boolean") return <Badge variant={value ? "default" : "secondary"}>{value ? "Yes" : "No"}</Badge>;
    if (Array.isArray(value)) return value.join(", ") || "—";
    const str = String(value);
    return str.length > 40 ? str.slice(0, 40) + "…" : str;
  };

  if (loading) return <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{rows.length} record(s) found (max 100)</p>
        <Button variant="outline" size="sm" onClick={fetchData}>Refresh</Button>
      </div>

      {rows.length === 0 ? (
        <Card><CardContent className="p-8 text-center text-muted-foreground">No records found in this table.</CardContent></Card>
      ) : (
        <div className="rounded-lg border overflow-auto max-h-[500px]">
          <Table>
            <TableHeader>
              <TableRow>
                {displayColumns.map(col => (
                  <TableHead key={col} className="whitespace-nowrap text-xs">
                    {col === "__user_name__" ? "User Name" : col}
                  </TableHead>
                ))}
                {config.editable.length > 0 && <TableHead className="text-xs">Actions</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map((row, i) => (
                <TableRow key={row.id || i}>
                  {displayColumns.map(col => (
                    <TableCell key={col} className="text-xs whitespace-nowrap">
                      {col === "__user_name__"
                        ? <Badge variant="outline" className="font-medium">{userNames[row.user_id] || "Unknown"}</Badge>
                        : formatCell(row[col])}
                    </TableCell>
                  ))}
                  {config.editable.length > 0 && (
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(row)}>
                          <Pencil className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => handleDelete(row.id)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Record</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            {config.editable.map(col => (
              <div key={col} className="space-y-1">
                <Label className="text-xs capitalize">{col.replace(/_/g, " ")}</Label>
                {["active", "completed", "onboarding_completed"].includes(col) ? (
                  <Select value={String(editValues[col])} onValueChange={v => setEditValues(p => ({ ...p, [col]: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Yes</SelectItem>
                      <SelectItem value="false">No</SelectItem>
                    </SelectContent>
                  </Select>
                ) : col === "role" ? (
                  <Select value={editValues[col] || "patient"} onValueChange={v => setEditValues(p => ({ ...p, [col]: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="patient">Patient</SelectItem>
                      <SelectItem value="doctor">Doctor</SelectItem>
                      <SelectItem value="admin">Admin</SelectItem>
                    </SelectContent>
                  </Select>
                ) : col === "status" ? (
                  <Select value={editValues[col] || "scheduled"} onValueChange={v => setEditValues(p => ({ ...p, [col]: v }))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="scheduled">Scheduled</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="cancelled">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={editValues[col] ?? ""}
                    onChange={e => setEditValues(p => ({ ...p, [col]: e.target.value }))}
                    placeholder={col}
                  />
                )}
              </div>
            ))}
            <Button onClick={handleSave} className="w-full">Save Changes</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function AdminStats() {
  const [stats, setStats] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      const tables: TableName[] = ["profiles", "vitals", "water_intake", "sleep_logs", "step_logs", "mood_logs", "medications", "doctor_appointments", "community_posts", "sos_events", "user_roles"];
      const results: Record<string, number> = {};
      await Promise.all(tables.map(async t => {
        const { count } = await supabase.from(t).select("*", { count: "exact", head: true });
        results[t] = count || 0;
      }));
      setStats(results);
      setLoading(false);
    };
    fetchStats();
  }, []);

  if (loading) return <div className="flex justify-center p-4"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3">
      {TABLE_CONFIG.map(t => (
        <Card key={t.name} className="border-0 shadow-sm">
          <CardContent className="p-3">
            <div className="flex items-center gap-2 mb-1">
              <t.icon className="h-4 w-4 text-primary" />
              <span className="text-xs font-medium truncate">{t.label}</span>
            </div>
            <p className="text-2xl font-bold">{stats[t.name] ?? "—"}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export default function AdminPanel() {
  const { isAdmin, loading: adminLoading } = useAdminCheck();
  const { loading: authLoading } = useAuth();
  const [userNames, setUserNames] = useState<Record<string, string>>({});

  useEffect(() => {
    const fetchNames = async () => {
      const { data } = await supabase.from("profiles").select("user_id, full_name");
      if (data) {
        const map: Record<string, string> = {};
        data.forEach((p: any) => { map[p.user_id] = p.full_name || "No Name"; });
        setUserNames(map);
      }
    };
    fetchNames();
  }, []);

  if (authLoading || adminLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-destructive/10">
          <ShieldAlert className="h-5 w-5 text-destructive" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <p className="text-sm text-muted-foreground">Manage all database tables and user data</p>
        </div>
      </div>

      <AdminStats />

      <Card>
        <CardContent className="p-0">
          <Tabs defaultValue="profiles" className="w-full">
            <div className="border-b overflow-x-auto">
              <TabsList className="h-auto p-1 bg-transparent flex-wrap justify-start">
                {TABLE_CONFIG.map(t => (
                  <TabsTrigger key={t.name} value={t.name} className="text-xs gap-1.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                    <t.icon className="h-3 w-3" />
                    {t.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </div>
            {TABLE_CONFIG.map(t => (
              <TabsContent key={t.name} value={t.name} className="p-4 mt-0">
                <AdminTableView config={t} userNames={userNames} />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
