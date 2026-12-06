# 🌟 Escola JERBS — Landing Page

> Landing page moderna, lúdica e de alta conversão para a Escola JERBS de Carapicuíba, SP.
> Construída com **Next.js 14**, **TypeScript**, **Tailwind CSS** e **Framer Motion**.

---

## 📁 Estrutura de Pastas

```
escola-jerbs/
│
├── app/                          # App Router do Next.js
│   ├── layout.tsx                # Layout raiz: fontes, metadados, <html>
│   ├── page.tsx                  # Página principal: compõe todas as seções
│   └── globals.css               # CSS global: variáveis, utilitários, animações
│
├── components/                   # Componentes React reutilizáveis
│   ├── Navbar.tsx                # Barra de navegação com glass effect
│   ├── Floating3DIcon.tsx        # ⭐ Ícone 3D flutuante (Framer Motion yoyo)
│   │
│   └── sections/                 # Uma pasta por seção da landing page
│       ├── HeroSection.tsx       # Seção hero: título, CTA, ícones 3D
│       ├── SobreSection.tsx      # Sobre nós: trajetória e metodologia
│       ├── TurmasSection.tsx     # Cards animados das turmas
│       ├── DiferenciaisSection.tsx # Grid de diferenciais
│       ├── GaleriaSection.tsx    # Grid masonry de eventos
│       ├── EstruturaSection.tsx  # Cards das instalações
│       └── ContatoSection.tsx    # Formulário, contato e rodapé
│
├── hooks/                        # Hooks customizados
│   └── useScrollReveal.ts        # Animações ao rolar a página
│
├── public/                       # Arquivos estáticos (imagens, ícones)
│   ├── icons/                    # ← Adicionar PNGs 3D aqui!
│   │   ├── 3d-book.png           # Livro 3D (Hero)
│   │   ├── 3d-backpack.png       # Mochila 3D (Hero)
│   │   ├── 3d-star.png           # Estrela 3D (Hero)
│   │   ├── 3d-pencil.png         # Lápis 3D (Hero)
│   │   └── 3d-ball.png           # Bola 3D (Hero)
│   └── galeria/                  # ← Adicionar fotos dos eventos aqui!
│       └── .gitkeep
│
├── tailwind.config.ts            # Tokens de design customizados
├── package.json                  # Dependências do projeto
└── tsconfig.json                 # Configuração do TypeScript
```

---

## 🚀 Como Rodar o Projeto

### 1. Instalar dependências
```bash
npm install
# ou
yarn install
```

### 2. Rodar em modo desenvolvimento
```bash
npm run dev
```
Acesse: [http://localhost:3000](http://localhost:3000)

### 3. Build para produção
```bash
npm run build
npm start
```

### Build com Docker

O `.dockerignore` impede que arquivos `.env` locais sejam enviados no contexto do build. O Dockerfile precisa dos argumentos `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` durante o build; o workflow do GitHub Actions já os fornece a partir dos secrets configurados. Variáveis disponíveis apenas na execução do contêiner não substituem esses argumentos no build do Next.js.

---

## 🎨 Sistema de Design

| Token              | Valor             | Uso                          |
|--------------------|-------------------|------------------------------|
| `--color-blue-dark`   | `#19194D`      | Azul Escuro (Principal)      |
| `--color-blue-medium` | `#1C75BC`      | Azul Médio                   |
| `--color-blue-light`  | `#008FC7`      | Azul Claro (Secundário)      |
| `--color-red`         | `#C1272D`      | Vermelho (acento)            |
| `--color-yellow`      | `#FBB03B`      | Amarelo (acento)             |
| `--color-cream`       | `#FDFAF6`      | Background principal         |
| `--font-display`      | Poppins        | Títulos e headings           |
| `--font-body`         | Quicksand      | Corpo do texto               |

---

## 🖼️ Como Adicionar Ícones 3D

1. Baixe PNGs com fundo transparente de sites como:
   - [Icons8](https://icons8.com/icons/set/3d)
   - [Sketchfab](https://sketchfab.com)
   - [Blender Market](https://blendermarket.com)

2. Coloque-os em `/public/icons/` com os nomes:
   - `3d-book.png`
   - `3d-backpack.png`
   - `3d-star.png`
   - `3d-pencil.png`
   - `3d-ball.png`

3. O componente `<Floating3DIcon>` já cuida da animação automaticamente!

---

## 📧 Configurar Formulário de Contato

No arquivo `ContatoSection.tsx`, a função `handleSubmit` está pronta para integração.
Opções recomendadas:

- **Resend** (email): Criar uma API Route em `/app/api/contato/route.ts`
- **WhatsApp API**: Usar o link já configurado no componente
- **Formspree**: Substituir o `onClick` pelo `action` do Formspree

---

## Instagram e cliques nas turmas

Antes de publicar a seção do Instagram, execute `sql/instagram_publicacoes.sql` no SQL Editor do projeto Supabase. Depois, autorize cada administrador que poderá editar as publicações, substituindo o e-mail abaixo pelo e-mail da conta já cadastrada no Supabase Auth:

```sql
INSERT INTO public.escola_instagram_editores (user_id)
SELECT id FROM auth.users WHERE email = 'email-do-administrador'
ON CONFLICT DO NOTHING;
```

Confirme que a consulta inseriu uma linha. A autorização é individual e não concede edição a todas as contas autenticadas. Para remover o acesso de um editor, exclua sua linha dessa tabela pelo SQL Editor.

No painel **Instagram**, cadastre até quatro links de posts ou Reels, inclusive os que contêm o nome do perfil, em ordem, com um título e, opcionalmente, uma imagem. A imagem pode ser enviada do dispositivo ou buscada pelo botão **Buscar miniatura do Instagram**, após configurar a integração abaixo. Use somente imagens autorizadas. A seção aparece no site quando houver publicações cadastradas.

### Otimização dos uploads

Novos uploads JPEG, PNG e WebP estáticos são preparados no navegador como WebP com qualidade 85, preservando a proporção e transparência. O maior lado é limitado a 2560 pixels no fundo do banner, 1920 nas demais fotos e 1080 no Instagram. Se a versão gerada não for menor, o arquivo original é mantido, mesmo que ultrapasse essas dimensões. O navegador precisa suportar a criação de WebP; caso contrário, o painel informa o erro.

GIF, SVG, imagens animadas e outros formatos são enviados sem conversão, com aviso, para preservar seu conteúdo. Links externos não são processados. Miniaturas buscadas na Meta recebem o mesmo tratamento no servidor, com limite de 1080 pixels e 8 MiB na imagem recebida; se a miniatura não puder ser processada, use o upload manual. A compressão pode ter perda visual discreta. Imagens existentes não são modificadas nem removidas automaticamente, e imagens substituídas ou enviadas sem salvar podem permanecer no Storage.

### Miniaturas do Instagram

1. Execute `sql/instagram_conexao.sql` no mesmo projeto Supabase, depois da migração de publicações.
2. Na Meta, crie um aplicativo de empresa e uma configuração da API do Instagram com login unificado. Selecione somente as permissões obrigatórias `instagram_basic` e `instagram_manage_messages`. A Meta exige acesso a mensagens nessa configuração, embora o site não use mensagens. A configuração e a autorização estão sujeitas às exigências e à análise da Meta.
3. Configure no **ambiente de execução do contêiner**, não como argumentos de build nem no código:
   - `META_APP_ID`: identificação do aplicativo Meta.
   - `META_APP_SECRET`: chave secreta do aplicativo Meta.
   - `META_CONFIG_ID`: identificação da configuração de login unificado.
   - `META_REDIRECT_URI`: URL HTTPS do retorno, por exemplo `https://escolajerbs.com.br/api/instagram/callback`. Cadastre exatamente essa URL na Meta.
   - `META_TOKEN_ENCRYPTION_KEY`: chave aleatória de 32 bytes em Base64. Gere-a em ambiente privado com `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"`.

Não publique nem compartilhe a chave secreta, a chave de criptografia ou o token da Meta. Guarde uma cópia segura da chave de criptografia: trocá-la invalida a conexão salva. Na stack do Portainer, cadastre as variáveis de ambiente da stack; o `docker-compose.yml` as repassa ao contêiner. Elas precisam persistir após recriações do contêiner e ficam disponíveis a administradores que possam inspecionar seu ambiente. O token fica criptografado no Supabase e acessível somente ao servidor com essa chave.

Após o deploy, acesse o painel pelo **mesmo domínio** configurado na URL de retorno (com ou sem `www`), clique em **Conectar Instagram**, autorize apenas a conta da escola e confira as permissões. Depois, cole um link dessa conta e saia do campo para buscar a miniatura automaticamente, se ainda não houver imagem. Use **Buscar miniatura do Instagram** para tentar novamente ou substituir a imagem, e clique em **Salvar**. A imagem é copiada para o Storage do site; se a Meta não disponibilizá-la ou a conexão deixar de funcionar, use o upload manual ou reconecte a conta. Não há classificação automática por desempenho. Excluir uma publicação no Instagram não remove automaticamente a cópia da imagem no Storage.

Em modo de desenvolvimento a Meta limita quem pode autorizar o aplicativo. Dependendo da configuração e da conta, pode ser necessário concluir a análise e outros requisitos da Meta antes do uso em produção. Para revogar o acesso, remova o aplicativo das integrações empresariais da Meta; a conexão poderá ser refeita pelo painel.

Os botões das turmas enviam o evento `select_turma` ao GA4 apenas com o consentimento para Analytics. Os parâmetros `turma_id` e `turma_nome` não incluem dados pessoais. Para consultar esses parâmetros em relatórios personalizados, cadastre-os como dimensões personalizadas no GA4.

Com o mesmo consentimento, o formulário envia `generate_lead` somente após o salvamento bem-sucedido. Os links de WhatsApp configurados nos slides e os botões de WhatsApp da página inicial enviam `whatsapp_click` com `origem` igual a `hero`, `flutuante`, `contato` ou `apos_formulario`. O link de privacidade para a secretaria e o DPO não faz parte dessa medição comercial. Cadastre `origem` como dimensão personalizada de evento no GA4 para consultá-la em relatórios. Os eventos não incluem dados do formulário; o clique no WhatsApp não confirma o envio da mensagem.

A mensagem pronta é montada somente ao clicar no botão após o formulário, sem expor seus dados em um link no HTML que possa ser coletado como clique de saída. Antes de publicar, confira também as configurações de medição automática do GA4 e valide que nenhum evento contém dados pessoais.

Após publicar, aceite o Analytics e confirme os eventos no Tempo real ou DebugView do GA4. Para Google Ads, vincule as contas e configure as conversões desejadas. Um clique no WhatsApp após o envio pode representar o mesmo contato: não some os dois eventos automaticamente como leads distintos.

---

## ⚡ Dependências

| Pacote            | Versão   | Uso                              |
|-------------------|----------|----------------------------------|
| `next`            | ^14.2    | Framework React com App Router   |
| `react`           | ^18.3    | Biblioteca UI                    |
| `framer-motion`   | ^11.3    | Animações (float, scroll, fade)  |
| `lucide-react`    | ^0.383   | Ícones UI                        |
| `tailwindcss`     | ^3.4     | Estilização utility-first        |
| `typescript`      | ^5.4     | Tipagem estática                 |

---

## 📞 Contato da Escola

**Escola JERBS** · Carapicuíba, SP  
📍 Endereço: Carapicuíba, São Paulo - SP  
📱 WhatsApp: (11) 9 9999-9999  
📧 E-mail: contato@escolajerbs.com.br  
🕐 Funcionamento: Seg–Sex, 7h às 18h

---

*Feito com ❤️ para a Escola JERBS — Transformando infâncias desde 1994*
