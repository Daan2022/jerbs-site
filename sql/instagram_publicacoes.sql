-- Execute no SQL Editor do projeto Supabase antes de publicar o site.
-- Em seguida, cadastre os editores conforme as instruções no README.

CREATE TABLE IF NOT EXISTS public.escola_instagram (
  posicao smallint PRIMARY KEY CHECK (posicao BETWEEN 1 AND 4),
  titulo text NOT NULL CHECK (length(trim(titulo)) BETWEEN 1 AND 120),
  url_publicacao text NOT NULL CHECK (
    url_publicacao ~ '^https://www\.instagram\.com/(p|reel|tv)/[A-Za-z0-9_-]+/$'
  ),
  imagem_url text CHECK (imagem_url IS NULL OR length(imagem_url) <= 2048)
);

CREATE TABLE IF NOT EXISTS public.escola_instagram_editores (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE
);

ALTER TABLE public.escola_instagram ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.escola_instagram_editores ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.escola_instagram_editores FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.pode_editar_instagram()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.escola_instagram_editores WHERE user_id = auth.uid()
  );
$$;

REVOKE ALL ON FUNCTION public.pode_editar_instagram() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.pode_editar_instagram() TO authenticated;
GRANT SELECT ON public.escola_instagram TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.escola_instagram TO authenticated;

DROP POLICY IF EXISTS "Instagram leitura pública" ON public.escola_instagram;
CREATE POLICY "Instagram leitura pública" ON public.escola_instagram
  FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Instagram inserção por editores" ON public.escola_instagram;
CREATE POLICY "Instagram inserção por editores" ON public.escola_instagram
  FOR INSERT TO authenticated WITH CHECK (public.pode_editar_instagram());

DROP POLICY IF EXISTS "Instagram atualização por editores" ON public.escola_instagram;
CREATE POLICY "Instagram atualização por editores" ON public.escola_instagram
  FOR UPDATE TO authenticated USING (public.pode_editar_instagram())
  WITH CHECK (public.pode_editar_instagram());

DROP POLICY IF EXISTS "Instagram exclusão por editores" ON public.escola_instagram;
CREATE POLICY "Instagram exclusão por editores" ON public.escola_instagram
  FOR DELETE TO authenticated USING (public.pode_editar_instagram());
