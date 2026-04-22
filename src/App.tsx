import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import AppLayout from "@/components/layout/AppLayout";
import Auth from "@/pages/Auth";
import Onboarding from "@/pages/Onboarding";
import Dashboard from "@/pages/Dashboard";
import Profile from "@/pages/Profile";
import Vitals from "@/pages/Vitals";
import Water from "@/pages/Water";
import SleepTracker from "@/pages/Sleep";
import Steps from "@/pages/Steps";
import Mood from "@/pages/Mood";
import HealthChat from "@/pages/HealthChat";
import SymptomChecker from "@/pages/SymptomChecker";
import HealthScore from "@/pages/HealthScore";
import Trends from "@/pages/Trends";
import Medications from "@/pages/Medications";
import SOS from "@/pages/SOS";
import Reports from "@/pages/Reports";
import Diet from "@/pages/Diet";
import Workouts from "@/pages/Workouts";
import Challenges from "@/pages/Challenges";
import News from "@/pages/News";
import Community from "@/pages/Community";
import Doctors from "@/pages/Doctors";
import Settings from "@/pages/Settings";
import DiseasePrediction from "@/pages/DiseasePrediction";
import AnomalyDetection from "@/pages/AnomalyDetection";
import Recommendations from "@/pages/Recommendations";
import ImageAnalysis from "@/pages/ImageAnalysis";
import SecurityDashboard from "@/pages/SecurityDashboard";
import EncryptionControls from "@/pages/EncryptionControls";
import CyberEducation from "@/pages/CyberEducation";
import ThreatMonitoring from "@/pages/ThreatMonitoring";
import AdminPanel from "@/pages/AdminPanel";
import NotFound from "@/pages/NotFound";
import { Loader2 } from "lucide-react";

const queryClient = new QueryClient();

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const { profile, loading: profileLoading } = useProfile();

  if (authLoading || profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) return <Navigate to="/auth" replace />;
  if (profile && !profile.onboarding_completed) return <Navigate to="/onboarding" replace />;

  return <AppLayout>{children}</AppLayout>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/auth" element={<Auth />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
      <Route path="/vitals" element={<ProtectedRoute><Vitals /></ProtectedRoute>} />
      <Route path="/water" element={<ProtectedRoute><Water /></ProtectedRoute>} />
      <Route path="/sleep" element={<ProtectedRoute><SleepTracker /></ProtectedRoute>} />
      <Route path="/steps" element={<ProtectedRoute><Steps /></ProtectedRoute>} />
      <Route path="/mood" element={<ProtectedRoute><Mood /></ProtectedRoute>} />
      <Route path="/chat" element={<ProtectedRoute><HealthChat /></ProtectedRoute>} />
      <Route path="/symptoms" element={<ProtectedRoute><SymptomChecker /></ProtectedRoute>} />
      <Route path="/score" element={<ProtectedRoute><HealthScore /></ProtectedRoute>} />
      <Route path="/trends" element={<ProtectedRoute><Trends /></ProtectedRoute>} />
      <Route path="/medications" element={<ProtectedRoute><Medications /></ProtectedRoute>} />
      <Route path="/sos" element={<ProtectedRoute><SOS /></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><Reports /></ProtectedRoute>} />
      <Route path="/diet" element={<ProtectedRoute><Diet /></ProtectedRoute>} />
      <Route path="/workouts" element={<ProtectedRoute><Workouts /></ProtectedRoute>} />
      <Route path="/challenges" element={<ProtectedRoute><Challenges /></ProtectedRoute>} />
      <Route path="/news" element={<ProtectedRoute><News /></ProtectedRoute>} />
      <Route path="/community" element={<ProtectedRoute><Community /></ProtectedRoute>} />
      <Route path="/doctors" element={<ProtectedRoute><Doctors /></ProtectedRoute>} />
      <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
      <Route path="/ml/prediction" element={<ProtectedRoute><DiseasePrediction /></ProtectedRoute>} />
      <Route path="/ml/anomalies" element={<ProtectedRoute><AnomalyDetection /></ProtectedRoute>} />
      <Route path="/ml/recommendations" element={<ProtectedRoute><Recommendations /></ProtectedRoute>} />
      <Route path="/ml/image-analysis" element={<ProtectedRoute><ImageAnalysis /></ProtectedRoute>} />
      <Route path="/security/dashboard" element={<ProtectedRoute><SecurityDashboard /></ProtectedRoute>} />
      <Route path="/security/encryption" element={<ProtectedRoute><EncryptionControls /></ProtectedRoute>} />
      <Route path="/security/education" element={<ProtectedRoute><CyberEducation /></ProtectedRoute>} />
      <Route path="/security/threats" element={<ProtectedRoute><ThreatMonitoring /></ProtectedRoute>} />
      <Route path="/admin" element={<ProtectedRoute><AdminPanel /></ProtectedRoute>} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
