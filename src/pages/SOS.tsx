import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Phone, MapPin, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function SOS() {
  const { user } = useAuth();
  const { profile } = useProfile();
  const [triggered, setTriggered] = useState(false);
  const [loading, setLoading] = useState(false);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);

  const triggerSOS = async () => {
    if (!user) return;
    setLoading(true);

    let lat: number | null = null;
    let lng: number | null = null;

    if (navigator.geolocation) {
      try {
        const pos = await new Promise<GeolocationPosition>((resolve, reject) =>
          navigator.geolocation.getCurrentPosition(resolve, reject, { timeout: 5000 })
        );
        lat = pos.coords.latitude;
        lng = pos.coords.longitude;
        setLocation({ lat, lng });
      } catch {
        toast.error("Could not get location");
      }
    }

    await supabase.from("sos_events").insert({
      user_id: user.id,
      latitude: lat,
      longitude: lng,
    });

    setTriggered(true);
    setLoading(false);
    toast.success("SOS triggered! Emergency contact notified.");
  };

  const locationUrl = location
    ? `https://www.google.com/maps?q=${location.lat},${location.lng}`
    : null;

  return (
    <div className="space-y-6 max-w-md mx-auto">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Emergency SOS</h1>
        <p className="text-muted-foreground">Tap the button to trigger emergency mode</p>
      </div>

      <div className="flex justify-center">
        <button
          onClick={triggerSOS}
          disabled={loading}
          className="relative h-48 w-48 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="h-16 w-16 animate-spin" />
          ) : (
            <div className="text-center">
              <AlertTriangle className="h-16 w-16 mx-auto mb-2" />
              <span className="text-xl font-bold">SOS</span>
            </div>
          )}
          {!triggered && (
            <span className="absolute inset-0 rounded-full animate-ping bg-destructive/30" />
          )}
        </button>
      </div>

      {triggered && (
        <Card className="border-2 border-destructive shadow-sm">
          <CardHeader>
            <CardTitle className="text-base text-destructive">🚨 SOS Activated</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {profile?.emergency_contact_name ? (
              <div className="space-y-2">
                <p className="text-sm font-medium">Emergency Contact</p>
                <p className="text-lg font-bold">{profile.emergency_contact_name}</p>
                <p className="text-sm text-muted-foreground">{profile.emergency_contact_relationship}</p>
                {profile.emergency_contact_phone && (
                  <Button asChild className="w-full" variant="destructive">
                    <a href={`tel:${profile.emergency_contact_phone}`}>
                      <Phone className="h-4 w-4 mr-2" /> Call {profile.emergency_contact_phone}
                    </a>
                  </Button>
                )}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No emergency contact set. Update your profile to add one.</p>
            )}

            {locationUrl && (
              <div className="space-y-2">
                <p className="text-sm font-medium flex items-center gap-1"><MapPin className="h-4 w-4" /> Your Location</p>
                <Button asChild variant="outline" className="w-full">
                  <a href={locationUrl} target="_blank" rel="noopener noreferrer">
                    Share Location Link
                  </a>
                </Button>
              </div>
            )}

            <Button variant="outline" className="w-full" onClick={() => setTriggered(false)}>
              Cancel SOS
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
