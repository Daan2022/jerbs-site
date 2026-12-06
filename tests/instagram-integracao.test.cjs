const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

function load(file, dependencies) {
  const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  const localRequire = name => Object.hasOwn(dependencies, name) ? dependencies[name] : require(name);
  new Function('module', 'exports', 'require', code)(module, module.exports, localRequire);
  return module.exports;
}

class MockResponse extends Response {
  constructor(body, options) {
    super(body, options);
    this.cookies = new Map();
    this.cookies.set = (name, value, options) => Map.prototype.set.call(this.cookies, name, { value, options });
  }
  static json(value, options = {}) {
    return new MockResponse(JSON.stringify(value), { ...options, headers: { ...options.headers, 'content-type': 'application/json' } });
  }
  static redirect(url) {
    return new MockResponse(null, { status: 307, headers: { location: url.toString() } });
  }
}

test('conexão e miniatura exigem editor e preservam o token no servidor', async () => {
  const environment = {
    META_APP_ID: '123',
    META_APP_SECRET: 'fake-app-secret',
    META_CONFIG_ID: '456',
    META_REDIRECT_URI: 'https://example.test/api/instagram/callback',
    META_TOKEN_ENCRYPTION_KEY: Buffer.alloc(32, 4).toString('base64'),
    NEXT_PUBLIC_SUPABASE_URL: 'https://supabase.example.test',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'fake-anon-key',
  };
  for (const [key, value] of Object.entries(environment)) process.env[key] = value;

  let connection = null;
  let uploaded = null;
  let permitted = true;
  const client = {
    auth: { getUser: async token => ({ data: { user: token === 'fake-session' ? { id: 'editor' } : null }, error: null }) },
    rpc: async () => ({ data: permitted, error: null }),
    from: () => ({
      select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: connection, error: null }) }) }),
      upsert: async row => { connection = row; return { error: null }; },
    }),
    storage: { from: () => ({
      upload: async (name, bytes, options) => { uploaded = { name, bytes, options }; return { error: null }; },
      getPublicUrl: name => ({ data: { publicUrl: `https://supabase.example.test/storage/v1/object/public/escola_jerbs/${name}` } }),
    }) },
  };
  const helper = load('services/instagramServer.ts', { '@supabase/supabase-js': { createClient: () => client } });
  const normalizer = load('services/instagramService.ts', { './supabaseClient': { supabase: client } });
  const animation = load('services/imagemAnimada.ts', {});
  const imageOptimizer = load('services/otimizarImagemServidor.ts', { './imagemAnimada': animation });
  const dependencies = {
    'next/server': { NextResponse: MockResponse },
    '@/services/instagramServer': helper,
    '@/services/instagramService': normalizer,
    '@/services/otimizarImagemServidor': imageOptimizer,
  };
  const connect = load('app/api/instagram/conectar/route.ts', dependencies);
  const callback = load('app/api/instagram/callback/route.ts', dependencies);
  const thumbnail = load('app/api/instagram/miniatura/route.ts', dependencies);
  const originalFetch = global.fetch;
  let mediaUrl = 'https://scontent.cdninstagram.com/thumb.jpg';
  let oversized = false;
  let remoteCalls = 0;
  const imageBytes = await require('sharp')({
    create: { width: 2200, height: 1400, channels: 3, background: '#2167ab' },
  }).jpeg({ quality: 95 }).toBuffer();
  global.fetch = async (input, options) => {
    const url = new URL(input);
    remoteCalls++;
    if (url.pathname.endsWith('/oauth/access_token')) return Response.json({ access_token: 'fake-meta-token' });
    if (url.pathname.endsWith('/assigned_instagram_accounts')) return Response.json({ data: [{ id: '999', username: 'school' }] });
    if (url.pathname.endsWith('/me')) return Response.json({ client_business_id: '888' });
    if (url.pathname.endsWith('/999/media')) return Response.json({
      data: [{ shortcode: 'AbC_123', media_type: 'VIDEO', thumbnail_url: mediaUrl }],
    });

    if (url.hostname === 'scontent.cdninstagram.com') return new Response(imageBytes, {
      headers: { 'content-type': 'image/jpeg', ...(oversized ? { 'content-length': '9000000' } : {}) },
    });
    throw new Error('Unexpected request');
  };
  try {
    const request = () => new Request('https://example.test/api/instagram/conectar', {
      method: 'POST', headers: { authorization: 'Bearer fake-session', origin: 'https://example.test' },
    });
    permitted = false;
    assert.equal((await connect.POST(request())).status, 403);
    assert.equal(remoteCalls, 0);
    permitted = true;
    const statusRequest = () => new Request('https://example.test/api/instagram/conectar', {
      headers: { authorization: 'Bearer fake-session' },
    });
    assert.deepEqual(await (await connect.GET(statusRequest())).json(), { conectado: false });
    const wrongOrigin = new Request('https://example.test/api/instagram/conectar', {
      method: 'POST', headers: { authorization: 'Bearer fake-session', origin: 'https://other.example.test' },
    });
    assert.equal((await connect.POST(wrongOrigin)).status, 400);
    const start = await connect.POST(request());
    assert.equal(start.status, 200);
    const { url } = await start.json();
    const state = new URL(url).searchParams.get('state');
    const cookie = start.cookies.get('jerbs_instagram_oauth');
    assert.equal(cookie.options.httpOnly, true);
    assert.equal(cookie.options.secure, true);
    assert.ok(!cookie.value.includes('fake-session'));
    const callbackRequest = suppliedState => ({
      nextUrl: new URL(`https://example.test/api/instagram/callback?code=fake-code&state=${suppliedState}`),
      cookies: { get: () => ({ value: cookie.value }) },
    });
    assert.match((await callback.GET(callbackRequest('wrong'))).headers.get('location'), /conexao=invalida/);
    assert.equal(remoteCalls, 0);
    assert.match((await callback.GET(callbackRequest(state))).headers.get('location'), /conexao=sucesso/);
    assert.ok(connection && !connection.credenciais.includes('fake-meta-token'));
    assert.equal(helper.descriptografar(connection.credenciais).token, 'fake-meta-token');
    const tampered = Buffer.from(connection.credenciais, 'base64url');
    tampered[tampered.length - 1] ^= 1;
    assert.throws(() => helper.descriptografar(tampered.toString('base64url')));
    assert.deepEqual(await (await connect.GET(statusRequest())).json(), { conectado: true });

    const imageRequest = link => new Request('https://example.test/api/instagram/miniatura', {
      method: 'POST', headers: { authorization: 'Bearer fake-session', 'content-type': 'application/json' },
      body: JSON.stringify({ url: link }),
    });
    const image = await thumbnail.POST(imageRequest('https://www.instagram.com/school/reel/AbC_123/?a=1'));
    assert.equal(image.status, 200);
    assert.match((await image.json()).url, /\/uploads\/instagram-.*\.webp$/);
    assert.equal(uploaded.options.contentType, 'image/webp');
    assert.ok(uploaded.bytes.length < imageBytes.length);
    const metadata = await require('sharp')(uploaded.bytes).metadata();
    assert.equal(metadata.width, 1080);
    assert.equal(metadata.height, 687);
    const uploadedBefore = uploaded;
    mediaUrl = 'https://evil.example/thumbnail.jpg';
    const rejected = await thumbnail.POST(imageRequest('https://instagram.com/reel/AbC_123/'));
    assert.equal(rejected.status, 502);
    assert.equal(uploaded, uploadedBefore);
    assert.equal((await thumbnail.POST(imageRequest('https://evil.example/reel/AbC_123/'))).status, 400);
    assert.equal((await thumbnail.POST(imageRequest('https://instagram.com/reel/NotFound/'))).status, 400);
    mediaUrl = '';
    assert.equal((await thumbnail.POST(imageRequest('https://instagram.com/reel/AbC_123/'))).status, 400);
    mediaUrl = 'https://scontent.cdninstagram.com/thumb.jpg';
    oversized = true;
    assert.equal((await thumbnail.POST(imageRequest('https://instagram.com/reel/AbC_123/'))).status, 400);
    assert.equal(uploaded, uploadedBefore);
    permitted = false;
    assert.equal((await thumbnail.POST(imageRequest('https://instagram.com/reel/AbC_123/'))).status, 403);
  } finally {
    global.fetch = originalFetch;
    for (const key of Object.keys(environment)) delete process.env[key];
  }
});

test('erro de conexão não esconde o cadastro, mas falha de carregamento oferece nova tentativa', () => {
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const render = (erro, erroCarregamento) => {
    const posts = [1, 2, 3, 4].map(posicao => ({ posicao, titulo: '', url_publicacao: '', imagem_url: null }));
    const values = [posts, [], false, erro, erroCarregamento, '', null, [], false, null, false, ''];
    let index = 0;
    const icons = Object.fromEntries(['Instagram', 'Loader2', 'Save', 'Trash2'].map(name => [name, () => null]));
    const dependencies = {
      react: { useState: () => [values[index++], () => {}], useEffect: () => {} },
      'lucide-react': icons,
      '@/components/admin/ImageUpload': { __esModule: true, default: () => null },
      '@/services/supabaseClient': { supabase: {} },
      '@/services/instagramService': {},
    };
    const component = load('app/admin/instagram/page.tsx', dependencies).default;
    return renderToStaticMarkup(React.createElement(component));
  };
  const connectionError = render('Erro de conexão', '');
  assert.match(connectionError, /Erro de conexão/);
  assert.match(connectionError, /id="link-1"/);
  assert.doesNotMatch(connectionError, /Tentar novamente/);
  const loadingError = render('', 'Erro ao carregar');
  assert.match(loadingError, /Erro ao carregar/);
  assert.match(loadingError, /Tentar novamente/);
  assert.doesNotMatch(loadingError, /id="link-1"/);
});
