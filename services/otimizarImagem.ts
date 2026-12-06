import { imagemAnimada } from './imagemAnimada';

const formatos = ['image/jpeg', 'image/png', 'image/webp'];

export async function otimizarImagem(file: File, maxDimension: number): Promise<{ arquivo: Blob; extensao: string; aviso?: string }> {
  if (!formatos.includes(file.type) ||
      (file.type !== 'image/jpeg' && imagemAnimada(new Uint8Array(await file.arrayBuffer()), file.type))) {
    return {
      arquivo: file,
      extensao: file.name.split('.').pop() || 'imagem',
      aviso: 'Este formato ou imagem animada será enviado sem otimização para preservar seu conteúdo.',
    };
  }

  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new Error('Não foi possível abrir a imagem selecionada.'));
      image.src = url;
    });
    const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Não foi possível preparar a imagem neste navegador.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const webp = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', 0.85));
    if (!webp || webp.type !== 'image/webp') {
      throw new Error('Seu navegador não conseguiu otimizar a imagem. Atualize-o e tente novamente.');
    }
    if (webp.size >= file.size) {
      return { arquivo: file, extensao: file.type === 'image/jpeg' ? 'jpg' : file.type.slice(6) };
    }
    return { arquivo: webp, extensao: 'webp' };
  } finally {
    URL.revokeObjectURL(url);
  }
}
