const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const sharp = require('sharp');

function load(file, dependencies = {}) {
  const source = fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2017, esModuleInterop: true },
  }).outputText;
  const module = { exports: {} };
  new Function('module', 'exports', 'require', code)(
    module, module.exports, name => Object.hasOwn(dependencies, name) ? dependencies[name] : require(name),
  );
  return module.exports;
}

const animation = load('services/imagemAnimada.ts');
const { otimizarImagemServidor } = load('services/otimizarImagemServidor.ts', { './imagemAnimada': animation });

test('miniaturas são reduzidas mantendo proporção e transparência', async () => {
  const original = await sharp({
    create: { width: 2160, height: 1440, channels: 4, background: { r: 90, g: 100, b: 200, alpha: 0.4 } },
  }).png().toBuffer();
  const result = await otimizarImagemServidor(original, 'image/png', 1080);
  const metadata = await sharp(result.bytes).metadata();
  assert.equal(result.tipo, 'image/webp');
  assert.ok(result.bytes.length < original.length);
  assert.equal(metadata.width, 1080);
  assert.equal(metadata.height, 720);
  assert.equal(metadata.hasAlpha, true);
});

test('imagem já menor é preservada e imagem inválida não é enviada', async () => {
  const original = await sharp({
    create: { width: 1, height: 1, channels: 3, background: '#ffffff' },
  }).webp({ quality: 20 }).toBuffer();
  const result = await otimizarImagemServidor(original, 'image/webp', 1080);
  assert.equal(result.tipo, 'image/webp');
  assert.deepEqual(result.bytes, original);
  await assert.rejects(otimizarImagemServidor(Buffer.from('imagem inválida'), 'image/jpeg', 1080));
  await assert.rejects(otimizarImagemServidor(original, 'image/jpeg', 1080), /formato/);
});

test('animações PNG e WebP são detectadas para não perder quadros', async () => {
  const png = Buffer.from('89504e470d0a1a0a000000086163544c000000020000000000000000', 'hex');
  const webp = Buffer.from('524946461200000057454250414e494d06000000000000000000', 'hex');
  assert.equal(animation.imagemAnimada(png, 'image/png'), true);
  assert.equal(animation.imagemAnimada(webp, 'image/webp'), true);
  await assert.rejects(otimizarImagemServidor(webp, 'image/webp', 1080), /animadas/);
});

test('upload manual mantém formatos animados ou não convertíveis com aviso', async () => {
  const { otimizarImagem } = load('services/otimizarImagem.ts', { './imagemAnimada': animation });
  const gif = { type: 'image/gif', name: 'animado.gif' };
  const result = await otimizarImagem(gif, 1920);
  assert.equal(result.arquivo, gif);
  assert.equal(result.extensao, 'gif');
  assert.match(result.aviso, /sem otimização/);
  const apng = Buffer.from('89504e470d0a1a0a000000086163544c000000020000000000000000', 'hex');
  const resultApng = await otimizarImagem({ type: 'image/png', name: 'animado.png', arrayBuffer: async () => apng }, 1920);
  assert.match(resultApng.aviso, /sem otimização/);
});

test('upload manual limita dimensões, mantém o menor arquivo e informa falha de conversão', async () => {
  const { otimizarImagem } = load('services/otimizarImagem.ts', { './imagemAnimada': animation });
  const originalImage = global.Image;
  const originalDocument = global.document;
  const createObjectURL = URL.createObjectURL;
  const revokeObjectURL = URL.revokeObjectURL;
  let canvas;
  let outputType = 'image/webp';
  let outputSize = 100;
  let revoked = 0;
  global.Image = class {
    naturalWidth = 4000;
    naturalHeight = 2000;
    set src(value) { this.onload(); }
  };
  global.document = {
    createElement() {
      canvas = {
        getContext: () => ({ drawImage() {} }),
        toBlob: callback => callback(new Blob([Buffer.alloc(outputSize)], { type: outputType })),
      };
      return canvas;
    },
  };
  URL.createObjectURL = () => 'blob:test';
  URL.revokeObjectURL = () => { revoked++; };
  const file = { type: 'image/jpeg', size: 1000, name: 'foto.jpg' };
  try {
    const optimized = await otimizarImagem(file, 1920);
    assert.equal(canvas.width, 1920);
    assert.equal(canvas.height, 960);
    assert.equal(optimized.extensao, 'webp');
    assert.equal(optimized.arquivo.size, 100);
    outputSize = 1200;
    const retained = await otimizarImagem(file, 1080);
    assert.equal(retained.arquivo, file);
    assert.equal(retained.extensao, 'jpg');
    outputType = 'image/png';
    await assert.rejects(otimizarImagem(file, 1080), /não conseguiu otimizar/);
    assert.equal(revoked, 3);
  } finally {
    global.Image = originalImage;
    global.document = originalDocument;
    URL.createObjectURL = createObjectURL;
    URL.revokeObjectURL = revokeObjectURL;
  }
});
