import { NextRequest, NextResponse } from 'next/server';
import {
  clienteEditor, configuracaoMeta, criptografar, descriptografar, graph,
} from '@/services/instagramServer';

function resultado(value: string) {
  const url = new URL('/admin/instagram', configuracaoMeta().redirectUri);
  url.searchParams.set('conexao', value);
  const response = NextResponse.redirect(url);
  response.headers.set('Cache-Control', 'no-store');
  response.headers.set('Referrer-Policy', 'no-referrer');
  response.cookies.set('jerbs_instagram_oauth', '', {
    httpOnly: true, secure: true, sameSite: 'lax', path: '/api/instagram/callback', maxAge: 0,
  });
  return response;
}

export async function GET(request: NextRequest) {
  try {
    configuracaoMeta();
  } catch {
    return new Response('A conexão com a Meta não está configurada no servidor.', { status: 503 });
  }
  try {
    const code = request.nextUrl.searchParams.get('code');
    const state = request.nextUrl.searchParams.get('state');
    const cookie = request.cookies.get('jerbs_instagram_oauth')?.value;
    if (!code || !state || !cookie) return resultado('cancelada');
    const saved = descriptografar(cookie);
    if (!saved || typeof saved !== 'object') return resultado('invalida');
    const data = saved as Record<string, unknown>;
    if (typeof data.state !== 'string' || state !== data.state || typeof data.token !== 'string' ||
        typeof data.expires !== 'number' || data.expires < Date.now()) return resultado('invalida');
    const client = await clienteEditor(data.token);
    const config = configuracaoMeta();
    const exchange = new URL('https://graph.facebook.com/v27.0/oauth/access_token');
    exchange.searchParams.set('client_id', config.appId);
    exchange.searchParams.set('client_secret', config.appSecret);
    exchange.searchParams.set('redirect_uri', config.redirectUri);
    exchange.searchParams.set('code', code);
    const response = await fetch(exchange, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(15000) });
    if (!response.ok) return resultado('falha');
    const exchanged: unknown = await response.json();
    if (!exchanged || typeof exchanged !== 'object' || !('access_token' in exchanged) ||
        typeof exchanged.access_token !== 'string' || !exchanged.access_token) return resultado('falha');
    const token = exchanged.access_token;
    const [business, accounts] = await Promise.all([
      graph('/me', { fields: 'client_business_id' }, token),
      graph('/me/assigned_instagram_accounts', { fields: 'id,username', limit: '100' }, token),
    ]);
    if (!business || typeof business !== 'object' || !('client_business_id' in business) ||
        typeof business.client_business_id !== 'string' || !business.client_business_id ||
        !accounts || typeof accounts !== 'object' || !('data' in accounts) || !Array.isArray(accounts.data)) {
      return resultado('falha');
    }
    if (accounts.data.length !== 1 || ('paging' in accounts && typeof accounts.paging === 'object' &&
        accounts.paging !== null && 'next' in accounts.paging)) return resultado('contas');
    const account: unknown = accounts.data[0];
    if (!account || typeof account !== 'object' || !('id' in account) || typeof account.id !== 'string' ||
        !/^\d+$/.test(account.id)) return resultado('falha');
    const credenciais = criptografar({
      token, businessId: business.client_business_id, accountId: account.id, configId: config.configId,
    });
    const savedConnection = await client.from('escola_instagram_conexao').upsert({ id: 1, credenciais });
    if (savedConnection.error) return resultado('banco');
    return resultado('sucesso');
  } catch {
    console.error('Não foi possível concluir a conexão com a Meta.');
    return resultado('falha');
  }
}
