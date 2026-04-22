import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Users, Send, Heart, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Community() {
  const { user } = useAuth();
  const [posts, setPosts] = useState<any[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [posting, setPosting] = useState(false);

  const fetchPosts = async () => {
    const { data } = await supabase
      .from("community_posts")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    setPosts(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchPosts(); }, []);

  const post = async () => {
    if (!user || !content.trim()) return;
    setPosting(true);
    await supabase.from("community_posts").insert({ user_id: user.id, content: content.trim() });
    setContent("");
    setPosting(false);
    toast.success("Posted!");
    fetchPosts();
  };

  const like = async (id: string, currentLikes: number) => {
    await supabase.from("community_posts").update({ likes: currentLikes + 1 }).eq("id", id);
    fetchPosts();
  };

  const deletePost = async (id: string) => {
    await supabase.from("community_posts").delete().eq("id", id);
    toast.success("Post deleted");
    fetchPosts();
  };

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold">Community</h1>
        <p className="text-muted-foreground">Share your health journey</p>
      </div>

      <Card className="border-0 shadow-sm">
        <CardContent className="p-4 space-y-3">
          <Textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Share a health tip, progress update, or motivation..." rows={3} />
          <Button onClick={post} disabled={posting || !content.trim()} className="w-full">
            {posting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Send className="h-4 w-4 mr-2" />}
            Post
          </Button>
        </CardContent>
      </Card>

      {posts.length === 0 ? (
        <Card className="border-0 shadow-sm">
          <CardContent className="p-8 text-center">
            <Users className="h-12 w-12 mx-auto text-muted-foreground/30 mb-3" />
            <p className="text-muted-foreground">No posts yet. Be the first to share!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {posts.map(p => (
            <Card key={p.id} className="border-0 shadow-sm">
              <CardContent className="p-4">
                <p className="text-sm mb-3">{p.content}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{new Date(p.created_at).toLocaleDateString()}</span>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => like(p.id, p.likes)}>
                      <Heart className="h-3 w-3 mr-1" /> {p.likes}
                    </Button>
                    {p.user_id === user?.id && (
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-destructive" onClick={() => deletePost(p.id)}>
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <p className="text-xs text-muted-foreground text-center">Please keep posts respectful and health-focused. No medical advice.</p>
    </div>
  );
}
