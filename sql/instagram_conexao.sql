-- Execute após instagram_publicacoes.sql.
-- O token da Meta é criptografado pelo servidor antes de ser salvo.
CREATE TABLE IF NOT EXISTS public.escola_instagram_conexao (
  id smallint PRIMARY KEY CHECK (id = 1),
  credenciais text NOT NULL
);

ALTER TABLE public.escola_instagram_conexao ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.escola_instagram_conexao FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.escola_instagram_conexao TO authenticated;

DROP POLICY IF EXISTS "Instagram conexão leitura por editores" ON public.escola_instagram_conexao;
CREATE POLICY "Instagram conexão leitura por editores" ON public.escola_instagram_conexao
  FOR SELECT TO authenticated USING (public.pode_editar_instagram());
DROP POLICY IF EXISTS "Instagram conexão inserção por editores" ON public.escola_instagram_conexao;
CREATE POLICY "Instagram conexão inserção por editores" ON public.escola_instagram_conexao
  FOR INSERT TO authenticated WITH CHECK (public.pode_editar_instagram());
DROP POLICY IF EXISTS "Instagram conexão atualização por editores" ON public.escola_instagram_conexao;
CREATE POLICY "Instagram conexão atualização por editores" ON public.escola_instagram_conexao
  FOR UPDATE TO authenticated USING (public.pode_editar_instagram())
  WITH CHECK (public.pode_editar_instagram());
