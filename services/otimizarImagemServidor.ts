import sharp from 'sharp';
import { imagemAnimada } from './imagemAnimada';

export async function otimizarImagemServidor(bytes: Uint8Array, tipo: string, maxDimension: number) {
  if (imagemAnimada(bytes, tipo)) throw new Error('Imagens animadas não podem ser otimizadas automaticamente.');
  const entrada = Buffer.from(bytes);
  const imagem = sharp(entrada, { limitInputPixels: 40_000_000 });
  const metadata = await imagem.metadata();
  const formatos: Record<string, string> = { 'image/jpeg': 'jpeg', 'image/png': 'png', 'image/webp': 'webp' };
  if (metadata.format !== formatos[tipo] || (metadata.pages || 1) > 1) {
    throw new Error('O formato da imagem recebida é inválido ou animado.');
  }
  const webp = await imagem
    .rotate()
    .resize({ width: maxDimension, height: maxDimension, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 85 })
    .toBuffer();
  if (webp.length >= entrada.length) return { bytes: entrada, tipo };
  return { bytes: webp, tipo: 'image/webp' };
}
