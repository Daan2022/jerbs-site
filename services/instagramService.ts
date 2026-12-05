import { supabase } from './supabaseClient';

export interface PublicacaoInstagram {
  posicao: number;
  titulo: string;
  url_publicacao: string;
  imagem_url: string | null;
}

export function linkPerfilInstagramValido(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && ['instagram.com', 'www.instagram.com'].includes(url.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function normalizarLinkInstagram(value: string): string | null {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || !['instagram.com', 'www.instagram.com'].includes(url.hostname.toLowerCase())) return null;
    if (!/^\/(p|reel|tv)\/[A-Za-z0-9_-]+\/?$/.test(url.pathname)) return null;
    return `https://www.instagram.com${url.pathname.replace(/\/?$/, '/')}`;
  } catch {
    return null;
  }
}

export function imagemInstagramValida(value: string): boolean {
  if (!value) return true;
  const { data: { publicUrl } } = supabase.storage.from('escola_jerbs').getPublicUrl('');
  return value.startsWith(publicUrl);
}

export async function buscarPublicacoesInstagram(): Promise<PublicacaoInstagram[]> {
  const { data, error } = await supabase.from('escola_instagram').select('posicao,titulo,url_publicacao,imagem_url').order('posicao');
  if (error) throw error;
  return data;
}

export async function salvarPublicacaoInstagram(item: PublicacaoInstagram): Promise<void> {
  const { data, error } = await supabase.from('escola_instagram').upsert(item, { onConflict: 'posicao' }).select('posicao');
  if (error) throw error;
  if (!data?.length) throw new Error('Publicação não foi salva. Verifique a permissão de edição.');
}

export async function excluirPublicacaoInstagram(posicao: number): Promise<void> {
  const { data, error } = await supabase.from('escola_instagram').delete().eq('posicao', posicao).select('posicao');
  if (error) throw error;
  if (!data?.length) throw new Error('Publicação não foi excluída. Verifique a permissão de edição.');
}
