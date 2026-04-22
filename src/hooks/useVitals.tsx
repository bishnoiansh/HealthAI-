import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { toast } from "sonner";

export interface Vital {
  id: string;
  user_id: string;
  recorded_at: string;
  heart_rate: number | null;
  bp_systolic: number | null;
  bp_diastolic: number | null;
  blood_sugar: number | null;
  body_temperature: number | null;
  spo2: number | null;
  weight_kg: number | null;
  notes: string | null;
}

export type VitalInput = Omit<Vital, "id" | "user_id">;

export function useVitals() {
  const { user } = useAuth();
  const [vitals, setVitals] = useState<Vital[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchVitals = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from("vitals")
      .select("*")
      .eq("user_id", user.id)
      .order("recorded_at", { ascending: false })
      .limit(100);
    if (error) { toast.error("Failed to load vitals"); return; }
    setVitals((data as unknown as Vital[]) ?? []);
    setLoading(false);
  }, [user]);

  useEffect(() => { fetchVitals(); }, [fetchVitals]);

  const addVital = async (input: VitalInput) => {
    if (!user) return;
    const { error } = await supabase.from("vitals").insert({ ...input, user_id: user.id });
    if (error) { toast.error("Failed to save vital"); return; }
    toast.success("Vital recorded!");
    await fetchVitals();
  };

  const deleteVital = async (id: string) => {
    const { error } = await supabase.from("vitals").delete().eq("id", id);
    if (error) { toast.error("Failed to delete"); return; }
    setVitals((prev) => prev.filter((v) => v.id !== id));
  };

  return { vitals, loading, addVital, deleteVital, refetch: fetchVitals };
}
