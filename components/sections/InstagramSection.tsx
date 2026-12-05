'use client';

import { useEffect, useState } from 'react';
import { Instagram, ArrowUpRight } from 'lucide-react';
import { buscarConfiguracoes } from '@/services/configuracoesService';
import { buscarPublicacoesInstagram, imagemInstagramValida, linkPerfilInstagramValido, normalizarLinkInstagram, type PublicacaoInstagram } from '@/services/instagramService';

export default function InstagramSection() {
  const [posts, setPosts] = useState<PublicacaoInstagram[]>([]);
  const [perfil, setPerfil] = useState('');
  const [erro, setErro] = useState(false);

  useEffect(() => {
    let active = true;
    buscarConfiguracoes().then(config => {
      if (active && config?.instagram_url) {
        if (linkPerfilInstagramValido(config.instagram_url)) setPerfil(config.instagram_url);
        else console.error('O link do perfil do Instagram é inválido.');
      }
    }).catch(error => console.error('Erro ao carregar perfil do Instagram:', error));
    buscarPublicacoesInstagram().then(items => {
      const validos = items.filter(item => normalizarLinkInstagram(item.url_publicacao) && imagemInstagramValida(item.imagem_url || ''));
      if (validos.length !== items.length) console.error('Há publicações do Instagram com links ou imagens inválidos.');
      if (active) setPosts(validos);
    }).catch(error => {
      console.error('Erro ao carregar publicações do Instagram:', error);
      if (active) setErro(true);
    });
    return () => { active = false; };
  }, []);

  if (!posts.length && !erro) return null;

  return (
    <section aria-labelledby="instagram-titulo" className="bg-white py-20">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center mb-10">
          <p className="text-sm font-bold uppercase tracking-widest text-[#1C75BC] mb-3">Nosso dia a dia</p>
          <h2 id="instagram-titulo" className="text-3xl md:text-5xl font-black text-[#2D2D2D]">Acompanhe a JERBS no Instagram</h2>
        </div>
        {erro ? (
          <p role="status" className="text-center text-[#5A5A6A]">Não foi possível carregar as publicações agora.</p>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {posts.map(post => (
              <a key={post.posicao} href={post.url_publicacao} target="_blank" rel="noopener noreferrer" aria-label={`${post.titulo} — abrir no Instagram`} className="group overflow-hidden rounded-3xl border border-[#E0F4FF] bg-[#F0F8FF] shadow-sm hover:shadow-lg transition-shadow">
                <div className="aspect-square relative flex items-center justify-center bg-gradient-to-br from-[#E0F4FF] to-[#FFF3CC] overflow-hidden">
                  {post.imagem_url ? (
                    <img src={post.imagem_url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                  ) : <Instagram className="h-14 w-14 text-[#1C75BC]" aria-hidden="true" />}
                  <span className="absolute right-3 top-3 rounded-full bg-white/90 p-2 text-[#1C75BC]"><Instagram size={18} aria-hidden="true" /></span>
                </div>
                <div className="flex items-center justify-between gap-2 p-4 text-sm font-bold text-[#2D2D2D]">
                  <span>{post.titulo}</span><ArrowUpRight className="h-4 w-4 shrink-0 text-[#1C75BC]" aria-hidden="true" />
                </div>
              </a>
            ))}
          </div>
        )}
        {perfil && (
          <div className="mt-8 text-center">
            <a href={perfil} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-2xl bg-[#1C75BC] px-6 py-3 font-bold text-white hover:bg-[#008FC7] transition-colors">
              <Instagram size={20} aria-hidden="true" /> Ver Instagram
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
