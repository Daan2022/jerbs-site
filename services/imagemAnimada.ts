export function imagemAnimada(bytes: Uint8Array, tipo: string): boolean {
  const texto = (inicio: number, tamanho: number) =>
    String.fromCharCode(...bytes.subarray(inicio, inicio + tamanho));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  if (tipo === 'image/png' && bytes.length >= 8) {
    let offset = 8;
    while (offset + 12 <= bytes.length) {
      const tamanho = view.getUint32(offset);
      const chunk = texto(offset + 4, 4);
      if (chunk === 'acTL') return true;
      if (chunk === 'IDAT' || chunk === 'IEND' || tamanho > bytes.length - offset - 12) break;
      offset += tamanho + 12;
    }
  }
  if (tipo === 'image/webp' && bytes.length >= 12) {
    let offset = 12;
    while (offset + 8 <= bytes.length) {
      const chunk = texto(offset, 4);
      const tamanho = view.getUint32(offset + 4, true);
      if (chunk === 'ANIM') return true;
      if (tamanho > bytes.length - offset - 8) break;
      offset += 8 + tamanho + (tamanho % 2);
    }
  }
  return false;
}
