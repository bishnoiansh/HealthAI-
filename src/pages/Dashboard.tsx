import { useProfile } from "@/hooks/useProfile";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, Droplets, Moon, Footprints, Heart, Brain, AlertTriangle } from "lucide-react";

const quickStats = [
  { title: "Heart Rate", value: "72 bpm", icon: Heart, color: "text-destructive" },
  { title: "Steps Today", value: "4,521", icon: Footprints, color: "text-primary" },
  { title: "Water", value: "5/8 glasses", icon: Droplets, color: "text-info" },
  { title: "Sleep", value: "7.2 hrs", icon: Moon, color: "text-purple-500" },
  { title: "Health Score", value: "82/100", icon: Activity, color: "text-success" },
  { title: "Mood", value: "Good", icon: Brain, color: "text-warning" },
];

export default function Dashboard() {
  const { profile } = useProfile();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">
          Welcome{profile?.full_name ? `, ${profile.full_name}` : ""}! 👋
        </h1>
        <p className="text-muted-foreground">Here's your health overview for today</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {quickStats.map((stat) => (
          <Card key={stat.title} className="border-0 shadow-sm">
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                <stat.icon className={`h-4 w-4 ${stat.color}`} />
                <span className="text-xs text-muted-foreground">{stat.title}</span>
              </div>
              <p className="text-lg font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">Recent Vitals</CardTitle>
            <CardDescription>Your latest readings</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Start tracking your vitals to see data here.</p>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">AI Insights</CardTitle>
            <CardDescription>Personalized recommendations</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Complete your profile to get AI-powered insights.</p>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-start gap-2 rounded-lg bg-warning/10 p-3 text-xs text-muted-foreground">
        <AlertTriangle className="h-4 w-4 mt-0.5 shrink-0 text-warning" />
        <p>This application is for informational purposes only. Not medical advice. Always consult a healthcare professional.</p>
      </div>
    </div>
  );
}
