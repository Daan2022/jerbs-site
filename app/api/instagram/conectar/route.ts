import { randomBytes } from 'node:crypto';
import { NextResponse } from 'next/server';
import { bearer, clienteEditor, configuracaoMeta, criptografar, erroInstagram, InstagramServerError } from '@/services/instagramServer';

export async function GET(request: Request) {
  try {
    const client = await clienteEditor(bearer(request));
    configuracaoMeta();
    const result = await client.from('escola_instagram_conexao').select('id').eq('id', 1).maybeSingle();
    if (result.error) throw new InstagramServerError('Não foi possível verificar a conexão do Instagram.', 503);
    return NextResponse.json({ conectado: !!result.data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return erroInstagram(error);
  }
}

export async function POST(request: Request) {
  try {
    const token = bearer(request);
    await clienteEditor(token);
    const config = configuracaoMeta();
    const origin = new URL(config.redirectUri).origin;
    if (request.headers.get('origin') !== origin) {
      throw new InstagramServerError(`Para conectar, acesse o painel em ${origin}.`);
    }
    const state = randomBytes(32).toString('base64url');
    const url = new URL('https://www.facebook.com/dialog/oauth');
    url.searchParams.set('client_id', config.appId);
    url.searchParams.set('config_id', config.configId);
    url.searchParams.set('redirect_uri', config.redirectUri);
    url.searchParams.set('response_type', 'code');
    url.searchParams.set('state', state);
    url.searchParams.set('prompt', 'login');
    const response = NextResponse.json({ url: url.toString() }, { headers: { 'Cache-Control': 'no-store' } });
    response.cookies.set('jerbs_instagram_oauth', criptografar({ state, token, expires: Date.now() + 10 * 60 * 1000 }), {
      httpOnly: true, secure: true, sameSite: 'lax', path: '/api/instagram/callback', maxAge: 600,
    });
    return response;
  } catch (error) {
    return erroInstagram(error);
  }
}
