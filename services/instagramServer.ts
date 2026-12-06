import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';
import { createClient } from '@supabase/supabase-js';

const graphUrl = 'https://graph.facebook.com/v27.0';

export class InstagramServerError extends Error {
  constructor(message: string, public readonly status = 400) {
    super(message);
  }
}

export function configuracaoMeta() {
  const appId = process.env.META_APP_ID;
  const appSecret = process.env.META_APP_SECRET;
  const configId = process.env.META_CONFIG_ID;
  const redirectUri = process.env.META_REDIRECT_URI;
  const chave = process.env.META_TOKEN_ENCRYPTION_KEY;
  if (!appId || !appSecret || !configId || !redirectUri || !chave) {
    throw new InstagramServerError('A conexão com a Meta ainda não foi configurada no servidor.', 503);
  }
  const key = Buffer.from(chave, 'base64');
  if (key.length !== 32 || key.toString('base64') !== chave) {
    throw new InstagramServerError('A chave de criptografia da Meta é inválida.', 503);
  }
  let url: URL;
  try {
    url = new URL(redirectUri);
  } catch {
    throw new InstagramServerError('A URL de retorno da Meta é inválida.', 503);
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.pathname !== '/api/instagram/callback' || url.search || url.hash) {
    throw new InstagramServerError('A URL de retorno da Meta é inválida.', 503);
  }
  return { appId, appSecret, configId, redirectUri, key };
}

export function criptografar(value: unknown): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', configuracaoMeta().key, iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value), 'utf8'), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), encrypted]).toString('base64url');
}

export function descriptografar(value: string): unknown {
  const bytes = Buffer.from(value, 'base64url');
  if (bytes.length < 29) throw new Error('Conteúdo criptografado inválido.');
  const decipher = createDecipheriv('aes-256-gcm', configuracaoMeta().key, bytes.subarray(0, 12));
  decipher.setAuthTag(bytes.subarray(12, 28));
  return JSON.parse(Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString('utf8'));
}

export async function clienteEditor(token: string) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new InstagramServerError('O servidor não está configurado para autenticação.', 503);
  const client = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data: { user }, error } = await client.auth.getUser(token);
  if (error || !user) throw new InstagramServerError('Sessão expirada. Entre novamente no painel.', 401);
  const permission = await client.rpc('pode_editar_instagram');
  if (permission.error) throw new InstagramServerError('Não foi possível verificar a permissão de edição.', 503);
  if (permission.data !== true) throw new InstagramServerError('Sua conta não tem permissão para editar o Instagram.', 403);
  return client;
}

export function bearer(request: Request): string {
  const match = request.headers.get('authorization')?.match(/^Bearer ([^\s]+)$/);
  if (!match) throw new InstagramServerError('Entre novamente no painel.', 401);
  return match[1];
}

export function erroInstagram(error: unknown): Response {
  if (error instanceof InstagramServerError) {
    return Response.json({ error: error.message }, { status: error.status });
  }
  console.error('Falha na integração do Instagram.');
  return Response.json({ error: 'Não foi possível concluir a operação com o Instagram.' }, { status: 500 });
}

export async function graph(path: string, params: Record<string, string>, token: string): Promise<unknown> {
  const url = new URL(`${graphUrl}${path}`);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new InstagramServerError('A Meta não conseguiu atender à solicitação. Verifique a conexão e as permissões.', 502);
  return response.json();
}

export type CredenciaisMeta = { token: string; businessId: string; accountId: string; configId: string };

export function credenciaisValidas(value: unknown): value is CredenciaisMeta {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return ['token', 'businessId', 'accountId', 'configId'].every(key => typeof item[key] === 'string' && !!item[key]);
}
