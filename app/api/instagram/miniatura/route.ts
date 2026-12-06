import { randomUUID } from 'node:crypto';
import { normalizarLinkInstagram } from '@/services/instagramService';
import { otimizarImagemServidor } from '@/services/otimizarImagemServidor';
import {
  bearer, clienteEditor, credenciaisValidas, descriptografar, erroInstagram, graph, InstagramServerError,
} from '@/services/instagramServer';

const limiteImagem = 8 * 1024 * 1024;
const tipos: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };

async function baixarImagem(endereco: string): Promise<{ bytes: Uint8Array; tipo: string }> {
  let url: URL;
  try {
    url = new URL(endereco);
  } catch {
    throw new InstagramServerError('A Meta retornou uma miniatura inválida.', 502);
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      !['cdninstagram.com', 'fbcdn.net'].some(domain => url.hostname === domain || url.hostname.endsWith(`.${domain}`))) {
    throw new InstagramServerError('A Meta retornou uma origem de imagem não permitida.', 502);
  }
  const response = await fetch(url, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000) });
  const tipo = response.headers.get('content-type')?.split(';')[0].trim().toLowerCase() || '';
  if (!response.ok || !tipos[tipo] || !response.body) {
    throw new InstagramServerError('A miniatura não está disponível. Envie uma imagem manualmente.', 502);
  }
  const tamanho = Number(response.headers.get('content-length'));
  if (tamanho > limiteImagem) throw new InstagramServerError('A miniatura é maior que o limite permitido.', 400);
  const reader = response.body.getReader();
  const partes: Uint8Array[] = [];
  let total = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > limiteImagem) throw new InstagramServerError('A miniatura é maior que o limite permitido.', 400);
      partes.push(value);
    }
  } finally {
    await reader.cancel();
  }
  if (!total) throw new InstagramServerError('A miniatura recebida está vazia.', 502);
  return { bytes: Buffer.concat(partes, total), tipo };
}

export async function POST(request: Request) {
  try {
    const client = await clienteEditor(bearer(request));
    const input: unknown = await request.json();
    if (!input || typeof input !== 'object' || !('url' in input) || typeof input.url !== 'string' || input.url.length > 2048) {
      throw new InstagramServerError('Informe o link da publicação.');
    }
    const link = normalizarLinkInstagram(input.url);
    if (!link) throw new InstagramServerError('Informe um link HTTPS válido de uma publicação ou Reel do Instagram.');
    const shortcode = new URL(link).pathname.split('/')[2];
    const connection = await client.from('escola_instagram_conexao').select('credenciais').eq('id', 1).maybeSingle();
    if (connection.error) throw new InstagramServerError('Não foi possível acessar a conexão do Instagram.', 503);
    if (!connection.data) throw new InstagramServerError('Conecte a conta do Instagram antes de buscar uma miniatura.');
    const credentials = descriptografar(connection.data.credenciais);
    if (!credenciaisValidas(credentials) || !/^\d+$/.test(credentials.accountId)) {
      throw new InstagramServerError('A conexão do Instagram é inválida. Conecte a conta novamente.', 503);
    }

    let cursor = '';
    let imagem = '';
    let encontrou = false;
    for (let pagina = 0; pagina < 20; pagina++) {
      const params: Record<string, string> = { fields: 'shortcode,media_type,media_url,thumbnail_url', limit: '100' };
      if (cursor) params.after = cursor;
      const result = await graph(`/${credentials.accountId}/media`, params, credentials.token);
      if (!result || typeof result !== 'object' || !('data' in result) || !Array.isArray(result.data)) {
        throw new InstagramServerError('A Meta retornou uma lista de publicações inválida.', 502);
      }
      const post: unknown = result.data.find((item: unknown) =>
        !!item && typeof item === 'object' && 'shortcode' in item && item.shortcode === shortcode);
      if (post && typeof post === 'object') {
        encontrou = true;
        const item = post as Record<string, unknown>;
        const url = item.media_type === 'VIDEO' ? item.thumbnail_url : item.media_url;
        if (typeof url === 'string') imagem = url;
        break;
      }
      const paging = 'paging' in result && result.paging && typeof result.paging === 'object'
        ? result.paging as Record<string, unknown> : null;
      if (!paging?.next) break;
      const cursors = paging.cursors && typeof paging.cursors === 'object'
        ? paging.cursors as Record<string, unknown> : null;
      if (!cursors || typeof cursors.after !== 'string' || !cursors.after || cursors.after === cursor) {
        throw new InstagramServerError('Não foi possível continuar a busca das publicações.', 502);
      }
      cursor = cursors.after;
      if (pagina === 19) throw new InstagramServerError('A busca atingiu o limite de páginas. Envie a imagem manualmente.');
    }
    if (!encontrou) throw new InstagramServerError('A publicação não foi encontrada na conta conectada.');
    if (!imagem) throw new InstagramServerError('A Meta não disponibilizou a miniatura. Envie uma imagem manualmente.');
    const baixada = await baixarImagem(imagem);
    let otimizada: Awaited<ReturnType<typeof otimizarImagemServidor>>;
    try {
      otimizada = await otimizarImagemServidor(baixada.bytes, baixada.tipo, 1080);
    } catch (error) {
      console.error('Erro ao otimizar miniatura do Instagram:', error);
      throw new InstagramServerError('Não foi possível otimizar a miniatura. Envie uma imagem manualmente.', 502);
    }
    const { bytes, tipo } = otimizada;
    const path = `uploads/instagram-${randomUUID()}.${tipos[tipo]}`;
    const upload = await client.storage.from('escola_jerbs').upload(path, bytes, { contentType: tipo, upsert: false });
    if (upload.error) throw new InstagramServerError('Não foi possível salvar a miniatura no armazenamento do site.', 502);
    const { data } = client.storage.from('escola_jerbs').getPublicUrl(path);
    return Response.json({ url: data.publicUrl }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return erroInstagram(error);
  }
}
