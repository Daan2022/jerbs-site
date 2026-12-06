'use client';

import { useEffect, useState } from 'react';
import { Instagram, Loader2, Save, Trash2 } from 'lucide-react';
import ImageUpload from '@/components/admin/ImageUpload';
import { supabase } from '@/services/supabaseClient';
import {
  buscarPublicacoesInstagram,
  excluirPublicacaoInstagram,
  imagemInstagramValida,
  normalizarLinkInstagram,
  salvarPublicacaoInstagram,
  type PublicacaoInstagram,
} from '@/services/instagramService';

const posicoes = [1, 2, 3, 4];
const vazio = (posicao: number): PublicacaoInstagram => ({ posicao, titulo: '', url_publicacao: '', imagem_url: null });

export default function InstagramAdmin() {
  const [posts, setPosts] = useState<PublicacaoInstagram[]>(posicoes.map(vazio));
  const [existentes, setExistentes] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState('');
  const [erroCarregamento, setErroCarregamento] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [ocupado, setOcupado] = useState<number | null>(null);
  const [uploads, setUploads] = useState<number[]>([]);
  const [conectando, setConectando] = useState(false);
  const [buscando, setBuscando] = useState<number | null>(null);
  const [conectado, setConectado] = useState(false);
  const [avisoConexao, setAvisoConexao] = useState('');

  const carregar = async () => {
    setLoading(true);
    setErro('');
    setErroCarregamento('');
    try {
      const itens = await buscarPublicacoesInstagram();
      setPosts(posicoes.map(posicao => itens.find(item => item.posicao === posicao) || vazio(posicao)));
      setExistentes(itens.map(item => item.posicao));
    } catch (error) {
      console.error('Erro ao carregar publicações do Instagram:', error);
      setErroCarregamento('Não foi possível carregar as publicações. Verifique a configuração do banco e tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void carregar();
    void verificarConexao();
    const url = new URL(window.location.href);
    const resultado = url.searchParams.get('conexao');
    if (resultado === 'sucesso') setMensagem('Conta do Instagram conectada.');
    else if (resultado === 'contas') setErro('Conecte somente a conta do Instagram da escola e tente novamente.');
    else if (resultado === 'banco') setErro('Não foi possível salvar a conexão. Verifique a migração do banco.');
    else if (resultado) setErro('Não foi possível conectar o Instagram. Tente novamente.');
    if (resultado) {
      url.searchParams.delete('conexao');
      window.history.replaceState(null, '', `${url.pathname}${url.search}${url.hash}`);
    }
  }, []);

  const tokenSessao = async () => {
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session?.access_token) throw new Error('Sessão expirada. Entre novamente no painel.');
    return data.session.access_token;
  };

  const verificarConexao = async () => {
    try {
      const token = await tokenSessao();
      const response = await fetch('/api/instagram/conectar', {
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      });
      const resultado: unknown = await response.json();
      if (!response.ok) {
        const message = resultado && typeof resultado === 'object' && 'error' in resultado && typeof resultado.error === 'string'
          ? resultado.error : 'Não foi possível verificar a conexão do Instagram.';
        throw new Error(message);
      }
      if (!resultado || typeof resultado !== 'object' || !('conectado' in resultado) || typeof resultado.conectado !== 'boolean') {
        throw new Error('O servidor retornou uma resposta inválida.');
      }
      setConectado(resultado.conectado);
    } catch (error) {
      console.error('Erro ao verificar conexão com Instagram:', error);
      setAvisoConexao(error instanceof Error ? error.message : 'Não foi possível verificar a conexão do Instagram.');
    }
  };

  const requisitar = async (caminho: string, dados?: object) => {
    const token = await tokenSessao();
    const response = await fetch(caminho, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(dados || {}),
    });
    const resultado: unknown = await response.json();
    if (!response.ok) {
      const message = resultado && typeof resultado === 'object' && 'error' in resultado && typeof resultado.error === 'string'
        ? resultado.error : 'Não foi possível concluir a operação.';
      throw new Error(message);
    }
    if (!resultado || typeof resultado !== 'object' || !('url' in resultado) || typeof resultado.url !== 'string') {
      throw new Error('O servidor retornou uma resposta inválida.');
    }
    return resultado.url;
  };

  const conectar = async () => {
    setConectando(true);
    setErro('');
    setMensagem('');
    try {
      const url = await requisitar('/api/instagram/conectar');
      const destino = new URL(url);
      if (destino.protocol !== 'https:' || destino.hostname !== 'www.facebook.com' || destino.pathname !== '/dialog/oauth') {
        throw new Error('A URL de conexão retornada é inválida.');
      }
      window.location.assign(destino.toString());
    } catch (error) {
      console.error('Erro ao iniciar conexão com Instagram:', error);
      setErro(error instanceof Error ? error.message : 'Não foi possível iniciar a conexão.');
      setConectando(false);
    }
  };

  const buscarMiniatura = async (item: PublicacaoInstagram) => {
    setBuscando(item.posicao);
    setErro('');
    setMensagem('');
    try {
      const url = await requisitar('/api/instagram/miniatura', { url: item.url_publicacao });
      if (!imagemInstagramValida(url)) throw new Error('A imagem retornada não pertence ao armazenamento do site.');
      atualizar(item.posicao, { imagem_url: url });
      setMensagem('Miniatura carregada. Clique em Salvar para publicar a alteração.');
    } catch (error) {
      console.error('Erro ao buscar miniatura:', error);
      setErro(error instanceof Error ? error.message : 'Não foi possível buscar a miniatura.');
    } finally {
      setBuscando(null);
    }
  };

  const atualizar = (posicao: number, alteracoes: Partial<PublicacaoInstagram>) => {
    setPosts(current => current.map(item => item.posicao === posicao ? { ...item, ...alteracoes } : item));
    setMensagem('');
    setErro('');
  };

  const salvar = async (e: React.FormEvent, item: PublicacaoInstagram) => {
    e.preventDefault();
    const url = normalizarLinkInstagram(item.url_publicacao);
    if (!url) {
      setErro('Informe um link HTTPS de uma publicação ou Reel do Instagram.');
      return;
    }
    if (!item.titulo.trim()) {
      setErro('Informe um título para a publicação.');
      return;
    }
    if (!imagemInstagramValida(item.imagem_url || '')) {
      setErro('Envie a imagem para o site usando o campo de upload.');
      return;
    }
    setOcupado(item.posicao);
    setErro('');
    setMensagem('');
    try {
      const atualizado = { ...item, titulo: item.titulo.trim(), url_publicacao: url, imagem_url: item.imagem_url || null };
      await salvarPublicacaoInstagram(atualizado);
      setPosts(current => current.map(post => post.posicao === item.posicao ? atualizado : post));
      setExistentes(current => current.includes(item.posicao) ? current : [...current, item.posicao]);
      setMensagem(`Publicação ${item.posicao} salva.`);
    } catch (error) {
      console.error('Erro ao salvar publicação do Instagram:', error);
      setErro('Não foi possível salvar. Verifique sua permissão de editor e tente novamente.');
    } finally {
      setOcupado(null);
    }
  };

  const excluir = async (posicao: number) => {
    if (!window.confirm(`Remover a publicação ${posicao} do site?`)) return;
    setOcupado(posicao);
    setErro('');
    setMensagem('');
    try {
      await excluirPublicacaoInstagram(posicao);
      setPosts(current => current.map(item => item.posicao === posicao ? vazio(posicao) : item));
      setExistentes(current => current.filter(id => id !== posicao));
      setMensagem(`Publicação ${posicao} removida.`);
    } catch (error) {
      console.error('Erro ao remover publicação do Instagram:', error);
      setErro('Não foi possível remover. Verifique sua permissão de editor e tente novamente.');
    } finally {
      setOcupado(null);
    }
  };

  return (
    <div className="p-4 sm:p-8 max-w-6xl">
      <header className="mb-8">
        <h2 className="flex items-center gap-3 text-3xl font-bold"><Instagram className="text-[#008FC7]" /> Instagram</h2>
        <p className="mt-2 text-white/60">Escolha até quatro publicações para mostrar no site, na ordem abaixo. A seleção é manual.</p>
        <p className="mt-2 text-sm text-white/50">Conecte o Instagram da escola para buscar a miniatura pelo link, ou envie uma imagem autorizada do seu dispositivo.</p>
        {avisoConexao && <p className="mt-2 text-sm text-amber-200">{avisoConexao} O upload manual continua disponível.</p>}
        {conectado && <p className="mt-2 text-sm text-emerald-300">Instagram conectado.</p>}
        <button type="button" onClick={conectar} disabled={conectando} className="mt-4 rounded-xl border border-white/20 px-4 py-2 text-sm font-bold hover:bg-white/10 disabled:opacity-50">
          {conectando ? 'Conectando...' : 'Conectar Instagram'}
        </button>
      </header>
      {erroCarregamento && <p role="alert" className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">{erroCarregamento}</p>}
      {erro && <p role="alert" className="mb-6 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-200">{erro}</p>}
      {mensagem && <p role="status" className="mb-6 rounded-xl border border-green-500/30 bg-green-500/10 p-4 text-green-200">{mensagem}</p>}
      {loading ? (
        <div className="flex justify-center py-16"><Loader2 className="animate-spin text-[#008FC7]" size={40} /></div>
      ) : erroCarregamento && existentes.length === 0 && posts.every(post => !post.titulo && !post.url_publicacao) ? (
        <button type="button" onClick={carregar} className="rounded-xl bg-[#1C75BC] px-5 py-3 font-bold">Tentar novamente</button>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {posts.map(item => (
            <form key={item.posicao} onSubmit={e => salvar(e, item)} className="space-y-5 rounded-3xl border border-white/10 bg-white/5 p-6">
              <h3 className="text-xl font-bold">Publicação {item.posicao}</h3>
              <div>
                <label htmlFor={`titulo-${item.posicao}`} className="block mb-2 text-sm font-semibold text-white/60">Título</label>
                <input id={`titulo-${item.posicao}`} required maxLength={120} value={item.titulo} onChange={e => atualizar(item.posicao, { titulo: e.target.value })} placeholder="Ex.: Um dia na escola" className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:border-[#008FC7] outline-none" />
              </div>
              <div>
                <label htmlFor={`link-${item.posicao}`} className="block mb-2 text-sm font-semibold text-white/60">Link da publicação</label>
                <input id={`link-${item.posicao}`} type="url" required disabled={buscando === item.posicao} value={item.url_publicacao} onChange={e => atualizar(item.posicao, { url_publicacao: e.target.value })} onBlur={() => {
                  if (conectado && !item.imagem_url && normalizarLinkInstagram(item.url_publicacao) && buscando === null && !uploads.includes(item.posicao)) {
                    void buscarMiniatura(item);
                  }
                }} placeholder="https://www.instagram.com/p/..." className="w-full rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus:border-[#008FC7] outline-none" />
                {item.imagem_url && <p className="mt-2 text-xs text-white/50">Se alterar o link, use o botão abaixo para atualizar a imagem.</p>}
              </div>
              <fieldset disabled={buscando === item.posicao}>
                <ImageUpload label="Imagem de prévia (opcional)" value={item.imagem_url || ''} onChange={url => atualizar(item.posicao, { imagem_url: url || null })} onUploadingChange={uploading => setUploads(current => uploading ? [...current, item.posicao] : current.filter(posicao => posicao !== item.posicao))} allowUrlInput={false} maxDimension={1080} />
              </fieldset>
              <button type="button" onClick={() => buscarMiniatura(item)} disabled={buscando !== null || ocupado !== null || uploads.includes(item.posicao)} className="rounded-xl border border-white/20 px-4 py-2 text-sm font-bold hover:bg-white/10 disabled:opacity-50">
                {buscando === item.posicao ? 'Buscando miniatura...' : 'Buscar miniatura do Instagram'}
              </button>
              <div className="flex flex-wrap gap-3">
                <button type="submit" disabled={ocupado !== null || buscando === item.posicao || uploads.includes(item.posicao)} className="inline-flex items-center gap-2 rounded-xl bg-[#008FC7] px-5 py-3 font-bold hover:bg-[#1C75BC] disabled:opacity-50"><Save size={18} /> {ocupado === item.posicao || buscando === item.posicao || uploads.includes(item.posicao) ? 'Aguarde...' : 'Salvar'}</button>
                {existentes.includes(item.posicao) && <button type="button" disabled={ocupado !== null || buscando === item.posicao || uploads.includes(item.posicao)} onClick={() => excluir(item.posicao)} className="inline-flex items-center gap-2 rounded-xl bg-red-500/15 px-5 py-3 font-bold text-red-300 hover:bg-red-500/25 disabled:opacity-50"><Trash2 size={18} /> Remover</button>}
              </div>
            </form>
          ))}
        </div>
      )}
    </div>
  );
}
