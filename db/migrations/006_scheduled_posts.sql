-- Articles with a future published_at stay hidden from visitors until that moment.
alter policy posts_public on public.posts using (status = 'published'::content_status and (published_at is null or published_at <= now()));
-- read_post() applies the same rule (see the function in the database).
