import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, CheckCircle, XCircle, ShieldCheck, AlertTriangle, Lock, Eye, Wifi } from "lucide-react";

const articles = [
  { title: "Protecting Your Health Data Online", icon: ShieldCheck, category: "Data Privacy",
    content: "Your health data is among the most sensitive personal information. Always use strong, unique passwords for health apps. Enable two-factor authentication wherever possible. Be cautious about sharing health data on social media or unsecured platforms." },
  { title: "Recognizing Phishing Attacks", icon: AlertTriangle, category: "Threats",
    content: "Phishing emails may impersonate healthcare providers. Always verify the sender's email address. Don't click suspicious links claiming to be from your doctor or health insurance. Legitimate providers won't ask for passwords via email." },
  { title: "Secure Password Practices", icon: Lock, category: "Passwords",
    content: "Use a password manager to generate and store strong passwords. Each account should have a unique password with 12+ characters including uppercase, lowercase, numbers, and symbols. Never reuse passwords across health platforms." },
  { title: "Public Wi-Fi Risks", icon: Wifi, category: "Network",
    content: "Avoid accessing health apps on public Wi-Fi. If necessary, use a VPN. Public networks can be monitored by attackers who could intercept your health data. Use your mobile data connection for sensitive health tasks." },
  { title: "Privacy Settings Guide", icon: Eye, category: "Data Privacy",
    content: "Regularly review app permissions on your phone. Disable location access for apps that don't need it. Review what data third-party apps can access. Delete accounts on health platforms you no longer use." },
];

const quizQuestions = [
  { q: "Which is the strongest password?", options: ["password123", "MyD0g$Name!", "aB3$kL9#mN2@xP5", "qwerty"], correct: 2 },
  { q: "What should you do if you receive an email asking for your health portal password?", options: ["Reply with your password", "Click the link to verify", "Report as phishing & delete it", "Forward to friends"], correct: 2 },
  { q: "Is it safe to access health records on public Wi-Fi?", options: ["Yes, always", "Only with a VPN", "Only on HTTPS sites", "Never"], correct: 1 },
  { q: "How often should you change your passwords?", options: ["Never", "Every 90 days or when compromised", "Every day", "Once a year"], correct: 1 },
];

export default function CyberEducation() {
  const [quizIdx, setQuizIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  const answer = (idx: number) => {
    setSelected(idx);
    if (idx === quizQuestions[quizIdx].correct) setScore(s => s + 1);
  };

  const next = () => {
    if (quizIdx < quizQuestions.length - 1) { setQuizIdx(i => i + 1); setSelected(null); }
    else setDone(true);
  };

  const reset = () => { setQuizIdx(0); setSelected(null); setScore(0); setDone(false); };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2"><BookOpen className="h-6 w-6 text-primary" /> Cyber Security Education</h1>
        <p className="text-muted-foreground">Learn how to protect your health data</p>
      </div>

      <Tabs defaultValue="articles">
        <TabsList><TabsTrigger value="articles">Articles</TabsTrigger><TabsTrigger value="quiz">Security Quiz</TabsTrigger></TabsList>

        <TabsContent value="articles" className="space-y-4 mt-4">
          {articles.map((a, i) => (
            <Card key={i}>
              <CardHeader className="pb-2">
                <div className="flex items-center gap-2">
                  <a.icon className="h-5 w-5 text-primary" />
                  <CardTitle className="text-base flex-1">{a.title}</CardTitle>
                  <Badge variant="outline">{a.category}</Badge>
                </div>
              </CardHeader>
              <CardContent><p className="text-sm text-muted-foreground">{a.content}</p></CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="quiz" className="mt-4">
          {done ? (
            <Card><CardContent className="py-12 text-center space-y-4">
              <p className="text-4xl font-bold">{score}/{quizQuestions.length}</p>
              <p className="text-muted-foreground">{score === quizQuestions.length ? "🎉 Perfect! You're a security pro!" : score >= 2 ? "👍 Good job! Review the articles to improve." : "📚 Keep learning! Read the articles and try again."}</p>
              <Button onClick={reset}>Retake Quiz</Button>
            </CardContent></Card>
          ) : (
            <Card><CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="outline">Question {quizIdx + 1}/{quizQuestions.length}</Badge>
                <span className="text-xs text-muted-foreground">Score: {score}</span>
              </div>
              <p className="font-medium">{quizQuestions[quizIdx].q}</p>
              <div className="space-y-2">
                {quizQuestions[quizIdx].options.map((o, i) => {
                  const isCorrect = i === quizQuestions[quizIdx].correct;
                  const showResult = selected !== null;
                  return (
                    <Button key={i} variant={showResult ? (isCorrect ? "default" : i === selected ? "destructive" : "outline") : "outline"}
                      className="w-full justify-start gap-2 text-left" onClick={() => !showResult && answer(i)} disabled={showResult}>
                      {showResult && isCorrect && <CheckCircle className="h-4 w-4" />}
                      {showResult && !isCorrect && i === selected && <XCircle className="h-4 w-4" />}
                      {o}
                    </Button>
                  );
                })}
              </div>
              {selected !== null && <Button onClick={next} className="w-full">{quizIdx < quizQuestions.length - 1 ? "Next Question" : "See Results"}</Button>}
            </CardContent></Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
