DROP POLICY "Anyone can view posts" ON public.community_posts;
CREATE POLICY "Authenticated users can view posts" ON public.community_posts FOR SELECT TO authenticated USING (true);