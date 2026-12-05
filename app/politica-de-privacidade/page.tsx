import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import {
  ShieldCheck,
  Gamepad2,
  Lock,
  UserCheck,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  Clock,
  HeartHandshake,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sparkles
} from 'lucide-react';

export const metadata: Metadata = {
  title: 'Política de Privacidade | Escola JERBS - Berçário e Educação Infantil',
  description:
    'Política de Privacidade e Proteção de Dados da Escola JERBS e de seus jogos e aplicativos infantis, em total conformidade com a LGPD (Lei 13.709/2018) e diretrizes de segurança de menores.',
  alternates: { canonical: '/politica-de-privacidade' },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: 'Política de Privacidade | Escola JERBS',
    description:
      'Compromisso com a proteção integral, privacidade infantil (LGPD Art. 14) e segurança nos jogos e canais digitais da Escola JERBS.',
    url: 'https://escolajerbs.com.br/politica-de-privacidade',
    siteName: 'Escola JERBS',
  },
};

export default function PoliticaPrivacidadePage() {
  const dataAtualizacao = '5 de dezembro de 2026';

  const destaques = [
    {
      icon: ShieldCheck,
      corIcon: 'text-[#1C75BC]',
      bgIcon: 'bg-[#E0F4FF]',
      titulo: 'Prioridade Absoluta da Criança',
      descricao:
        'Tratamento de dados infantis pautado no Artigo 14 da LGPD, sempre no melhor interesse da criança e com consentimento dos pais.',
    },
    {
      icon: Gamepad2,
      corIcon: 'text-[#C1272D]',
      bgIcon: 'bg-[#FFE8E8]',
      titulo: 'Jogos 100% Seguros e Educativos',
      descricao:
        'Nossos jogos não coletam dados pessoais das crianças, não possuem rastreamento comportamental e cumprem as políticas de proteção familiar.',
    },
    {
      icon: Lock,
      corIcon: 'text-[#008FC7]',
      bgIcon: 'bg-[#E0F4FF]',
      titulo: 'Dados Protegidos e Sem Venda',
      descricao:
        'Não vendemos, não alugamos e não compartilhamos informações com terceiros para fins de publicidade direcionada.',
    },
    {
      icon: UserCheck,
      corIcon: 'text-[#2E7D32]',
      bgIcon: 'bg-[#E8F5E9]',
      titulo: 'Controle Total dos Pais',
      descricao:
        'Pais e responsáveis têm autonomia para consultar, corrigir, atualizar ou solicitar a exclusão de dados a qualquer momento.',
    },
  ];

  const secoes = [
    { id: 'controlador', titulo: '1. Quem Somos e Identificação do Controlador' },
    { id: 'jogos-infantis', titulo: '2. Jogos Educativos e Proteção de Menores (Google Play, Apple e COPPA)' },
    { id: 'dados-coletados', titulo: '3. Dados Coletados no Site Institucional' },
    { id: 'bases-legais', titulo: '4. Bases Legais e Consentimento dos Pais (LGPD Art. 14)' },
    { id: 'cookies', titulo: '5. Cookies e Tecnologias de Navegação' },
    { id: 'compartilhamento', titulo: '6. Compartilhamento e Transferência de Dados' },
    { id: 'seguranca', titulo: '7. Segurança, Armazenamento e Retenção' },
    { id: 'direitos', titulo: '8. Seus Direitos como Titular e Responsável Legal' },
    { id: 'contato-dpo', titulo: '9. Canal de Contato do Encarregado (DPO)' },
    { id: 'atualizacoes', titulo: '10. Atualizações desta Política' },
  ];

  return (
    <div className="min-h-screen bg-[#FDFAF6] text-[#2D2D2D]">
      {/* ── Barra Superior / Header de Navegação ── */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-[#E0F4FF] transition-all">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="flex items-center gap-3 group focus:outline-none focus:ring-2 focus:ring-[#008FC7] rounded-xl px-1"
          >
            <div className="relative w-40 h-12 transition-transform duration-300 group-hover:scale-105">
              <Image
                src="/images/icon-logo-jerbs.png"
                alt="Logo Escola JERBS"
                fill
                sizes="160px"
                className="object-contain object-left"
                priority
              />
            </div>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-bold text-[#1C75BC] bg-[#E0F4FF] hover:bg-[#1C75BC] hover:text-white transition-all shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Voltar para o Início</span>
            <span className="sm:hidden">Início</span>
          </Link>
        </div>
      </header>

      {/* ── Banner Principal ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#E0F4FF]/60 via-[#FDFAF6] to-[#FDFAF6] py-14 md:py-20 border-b border-[#E0F4FF]">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#008FC7]/30 text-[#008FC7] text-xs md:text-sm font-bold shadow-sm mb-6">
            <Sparkles className="w-4 h-4 text-[#FBB03B]" />
            <span>LGPD · Diretrizes para Educação Infantil & Aplicativos Lúdicos</span>
          </div>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#19194D] tracking-tight mb-4">
            Política de Privacidade e Proteção de Dados
          </h1>

          <p className="max-w-3xl mx-auto text-base sm:text-lg text-[#5A5A6A] leading-relaxed mb-6 font-medium">
            Na <strong>Escola JERBS</strong>, a segurança e a privacidade das crianças e de suas famílias são valores inegociáveis. Conheça detalhadamente nossas práticas tanto no ambiente escolar, em nosso website institucional, quanto em nossos jogos e aplicativos educativos.
          </p>

          <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/80 rounded-lg border border-black/5 text-xs text-[#5A5A6A]">
            <Clock className="w-3.5 h-3.5 text-[#1C75BC]" />
            <span>Última atualização: <strong>{dataAtualizacao}</strong></span>
          </div>
        </div>
      </section>

      {/* ── Conteúdo Central ── */}
      <main className="max-w-5xl mx-auto px-6 py-12">
        {/* Cards de Resumo */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-14">
          {destaques.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-white rounded-3xl p-6 border border-black/5 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-start"
              >
                <div className={`w-12 h-12 rounded-2xl ${item.bgIcon} ${item.corIcon} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-[#19194D] text-base mb-2">
                  {item.titulo}
                </h3>
                <p className="text-xs text-[#5A5A6A] leading-relaxed">
                  {item.descricao}
                </p>
              </div>
            );
          })}
        </div>

        {/* Sumário Rápido de Navegação */}
        <div className="bg-white rounded-3xl p-6 md:p-8 border border-[#E0F4FF] shadow-sm mb-14">
          <h2 className="text-lg font-bold text-[#19194D] mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-[#008FC7]" />
            Sumário dos Tópicos
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            {secoes.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="text-[#1C75BC] hover:text-[#008FC7] hover:underline py-1 flex items-center gap-2 font-medium"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#008FC7]" />
                {s.titulo}
              </a>
            ))}
          </div>
        </div>

        {/* ── Seções Detalhadas ── */}
        <div className="space-y-12 text-[#4A4A5A] text-sm sm:text-base leading-relaxed">

          {/* 1. Identificação */}
          <section id="controlador" className="scroll-mt-24 bg-white rounded-3xl p-6 md:p-10 border border-black/5 shadow-sm">
            <h2 className="text-xl md:text-2xl font-black text-[#19194D] mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#E0F4FF] text-[#1C75BC] text-sm font-black flex items-center justify-center">1</span>
              Quem Somos e Identificação do Controlador
            </h2>
            <p className="mb-4">
              Esta Política de Privacidade aplica-se à <strong>Escola JERBS</strong> (instituição especializada em Berçário e Educação Infantil), que atua como Controladora de dados no âmbito das atividades do website <code>escolajerbs.com.br</code>, canais digitais de atendimento e aplicativos ou jogos pedagógicos desenvolvidos pela escola.
            </p>
            <div className="bg-[#FDFAF6] rounded-2xl p-5 border border-black/5 space-y-2 text-sm text-[#2D2D2D]">
              <p><strong>Instituição:</strong> Escola JERBS — Berçário e Educação Infantil</p>
              <p><strong>Localização:</strong> Rua Versalhes, 150, Carapicuíba - SP, CEP 06385-505</p>
              <p><strong>Telefone / WhatsApp:</strong> (11) 4188-5153</p>
              <p><strong>Website Oficial:</strong> <a href="https://escolajerbs.com.br" className="text-[#1C75BC] underline">https://escolajerbs.com.br</a></p>
              <p><strong>Contato de Privacidade:</strong> <a href="mailto:privacidade@escolajerbs.com.br" className="text-[#1C75BC] underline">privacidade@escolajerbs.com.br</a></p>
            </div>
          </section>

          {/* 2. Jogos Infantis */}
          <section id="jogos-infantis" className="scroll-mt-24 bg-white rounded-3xl p-6 md:p-10 border border-black/5 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 rounded-xl bg-[#FFE8E8] text-[#C1272D] text-sm font-black flex items-center justify-center">2</span>
              <h2 className="text-xl md:text-2xl font-black text-[#19194D]">
                Jogos Educativos e Proteção de Menores
              </h2>
            </div>

            <div className="p-4 rounded-2xl bg-[#E0F4FF]/50 border border-[#008FC7]/20 mb-6 text-sm text-[#19194D]">
              <strong className="block mb-1 text-[#008FC7] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" /> Diretrizes para Famílias (Google Play Families & Apple Kids Category)
              </strong>
              Nossos jogos pedagógicos foram concebidos com a finalidade exclusiva de estimular o aprendizado lúdico infantil (coordenação motora, raciocínio lógico, cores e números), respeitando rigorosamente o ambiente seguro e livre de riscos digitais.
            </div>

            <p className="mb-4">
              Em total harmonia com o <strong>Artigo 14 da LGPD (Lei nº 13.709/2018)</strong>, com a <strong>COPPA (Children's Online Privacy Protection Act)</strong> e com a <strong>Política de Famílias do Google Play / Apple</strong>, estabelecemos:
            </p>

            <ul className="space-y-3 mb-6">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#2E7D32] shrink-0 mt-0.5" />
                <span>
                  <strong>Não exigimos nem coletamos dados pessoais das crianças:</strong> Nossos jogos funcionam sem necessidade de cadastro, login, biometria, fornecimento de nome, telefone, e-mail, fotos, gravação de voz ou dados de localização por parte das crianças.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#2E7D32] shrink-0 mt-0.5" />
                <span>
                  <strong>Zero anúncios comportamentais de terceiros:</strong> Não veiculamos anúncios direcionados, publicidade invasiva, pop-ups de redes externas ou qualquer publicidade baseada em rastreamento comportamental de crianças.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#2E7D32] shrink-0 mt-0.5" />
                <span>
                  <strong>Não condicionamento de acesso:</strong> O acesso e a diversão nos jogos pedagógicos nunca são condicionados ao fornecimento de dados pessoais.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#2E7D32] shrink-0 mt-0.5" />
                <span>
                  <strong>Progresso salvo exclusivamente no dispositivo (Offline / Local):</strong> Se o jogo guardar pontuação ou fases concluídas, estes dados são salvos localmente na memória do próprio aparelho do usuário, podendo ser removidos a qualquer momento ao limpar os dados do app ou desinstalá-lo.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#2E7D32] shrink-0 mt-0.5" />
                <span>
                  <strong>Sem links externos inseguros ou compras ocultas:</strong> O aplicativo não induz a criança a realizar transações financeiras acidentais nem a acessar redes sociais externas desprotegidas.
                </span>
              </li>
            </ul>
          </section>

          {/* 3. Dados Coletados */}
          <section id="dados-coletados" className="scroll-mt-24 bg-white rounded-3xl p-6 md:p-10 border border-black/5 shadow-sm">
            <h2 className="text-xl md:text-2xl font-black text-[#19194D] mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#E0F4FF] text-[#1C75BC] text-sm font-black flex items-center justify-center">3</span>
              Dados Coletados no Site Institucional
            </h2>
            <p className="mb-4">
              No site institucional da Escola JERBS (<code>escolajerbs.com.br</code>), pais ou responsáveis podem fornecer os seguintes dados ao entrar em contato. As tecnologias de navegação descritas na seção 5 também podem coletar dados de uso:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div className="p-4 rounded-2xl bg-[#FDFAF6] border border-black/5">
                <h4 className="font-bold text-[#19194D] mb-2 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#008FC7]" />
                  Dados do Responsável Legal
                </h4>
                <ul className="text-xs sm:text-sm space-y-1 text-[#5A5A6A]">
                  <li>• Nome completo do responsável</li>
                  <li>• Número de telefone / WhatsApp para contato</li>
                  <li>• Mensagem ou dúvidas enviadas voluntariamente</li>
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-[#FDFAF6] border border-black/5">
                <h4 className="font-bold text-[#19194D] mb-2 flex items-center gap-2">
                  <HeartHandshake className="w-4 h-4 text-[#C1272D]" />
                  Informações da Criança (para Pré-Matrícula)
                </h4>
                <ul className="text-xs sm:text-sm space-y-1 text-[#5A5A6A]">
                  <li>• Primeiro nome ou apelido da criança</li>
                  <li>• Faixa etária ou idade (para indicação da turma adequada)</li>
                  <li>• Turno de preferência (Integral, Manhã, Tarde)</li>
                </ul>
              </div>
            </div>

            <p className="text-xs text-[#5A5A6A] italic">
              * Nota: A solicitação do nome e idade aproximada da criança no formulário tem como único propósito permitir que a coordenação pedagógica oriente a família sobre vagas na turma correspondente (Berçário, Maternal ou Pré-escola).
            </p>
          </section>

          {/* 4. Bases Legais */}
          <section id="bases-legais" className="scroll-mt-24 bg-white rounded-3xl p-6 md:p-10 border border-black/5 shadow-sm">
            <h2 className="text-xl md:text-2xl font-black text-[#19194D] mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#E0F4FF] text-[#1C75BC] text-sm font-black flex items-center justify-center">4</span>
              Bases Legais e Consentimento dos Pais (LGPD Art. 14)
            </h2>
            <p className="mb-4">
              O tratamento de dados pessoais realizado pela Escola JERBS obedece rigorosamente às disposições da Lei Federal nº 13.709/2018 (Lei Geral de Proteção de Dados Pessoais - LGPD), sob as seguintes bases legais:
            </p>
            <ul className="space-y-3 mb-4">
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#1C75BC] mt-2 shrink-0" />
                <span>
                  <strong>Consentimento Específico e em Destaque (Art. 14, § 1º da LGPD):</strong> Ao preencher os formulários do site ou agendar visitas, o pai, mãe ou responsável legal expressa concordância voluntária para que a escola entre em contato a respeito da admissão do aluno.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#1C75BC] mt-2 shrink-0" />
                <span>
                  <strong>Procedimentos Preliminares Relacionados a Contrato (Art. 7º, V):</strong> Atendimento a solicitações de valores de mensalidades, propostas pedagógicas e agendamento de visita à estrutura física da escola.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-2 h-2 rounded-full bg-[#1C75BC] mt-2 shrink-0" />
                <span>
                  <strong>Cumprimento de Obrigação Legal ou Regulatória (Art. 7º, II):</strong> Manutenção de prontuários educacionais exigidos pelos órgãos de ensino e Secretarias de Educação uma vez efetivada a matrícula formal.
                </span>
              </li>
            </ul>
          </section>

          {/* 5. Cookies */}
          <section id="cookies" className="scroll-mt-24 bg-white rounded-3xl p-6 md:p-10 border border-black/5 shadow-sm">
            <h2 className="text-xl md:text-2xl font-black text-[#19194D] mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#E0F4FF] text-[#1C75BC] text-sm font-black flex items-center justify-center">5</span>
              Cookies e Tecnologias de Navegação
            </h2>
            <p className="mb-3">
              O site utiliza tecnologias necessárias ao funcionamento e um contador interno de visitas. Com sua autorização, utiliza também o Google Analytics 4 para entender o uso das páginas e melhorar o site. O Google Analytics pode usar cookies e processar dados de navegação, como páginas acessadas, cliques nos botões das turmas e do WhatsApp, envios bem-sucedidos do formulário e informações do dispositivo. Esses eventos não incluem os dados preenchidos no formulário.
            </p>
            <p className="mb-3">
              A medição do Google Analytics só é ativada após sua escolha. Você pode recusar ou alterar essa preferência a qualquer momento no botão “Alterar cookies” do site. A recusa não impede o acesso ao conteúdo.
            </p>
            <p>
              Você também pode configurar seu navegador para bloquear ou excluir cookies. Saiba mais sobre o tratamento de dados pelo Google em sua <a href="https://policies.google.com/privacy?hl=pt-BR" target="_blank" rel="noopener noreferrer" className="text-[#1C75BC] underline">Política de Privacidade</a>.
            </p>
          </section>

          {/* 6. Compartilhamento */}
          <section id="compartilhamento" className="scroll-mt-24 bg-white rounded-3xl p-6 md:p-10 border border-black/5 shadow-sm">
            <h2 className="text-xl md:text-2xl font-black text-[#19194D] mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#E0F4FF] text-[#1C75BC] text-sm font-black flex items-center justify-center">6</span>
              Compartilhamento e Transferência de Dados
            </h2>
            <p className="mb-4">
              A Escola JERBS <strong>NUNCA comercializa, aluga ou cede dados pessoais de alunos ou famílias</strong> para fins publicitários ou mercadológicos.
            </p>
            <p className="mb-3">
              O compartilhamento de dados ocorre estritamente nos casos indispensáveis:
            </p>
            <ul className="space-y-2 mb-2 text-sm text-[#5A5A6A]">
              <li>• <strong>Provedores de Tecnologia e Hospedagem Segura:</strong> Servidores de banco de dados e hospedagem web protegidos por padrões rígidos de criptografia e conformidade legal;</li>
              <li>• <strong>Google Analytics:</strong> Medição de uso do site quando autorizada pelo visitante;</li>
              <li>• <strong>Canais Oficiais de Mensagens:</strong> Integração com serviços de comunicação (como API do WhatsApp) apenas para envio da resposta solicitada pelo próprio responsável;</li>
              <li>• <strong>Autoridades Públicas e de Ensino:</strong> Mediante determinação legal ou regulatória das autoridades educacionais competentes.</li>
            </ul>
          </section>

          {/* 7. Segurança */}
          <section id="seguranca" className="scroll-mt-24 bg-white rounded-3xl p-6 md:p-10 border border-black/5 shadow-sm">
            <h2 className="text-xl md:text-2xl font-black text-[#19194D] mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#E0F4FF] text-[#1C75BC] text-sm font-black flex items-center justify-center">7</span>
              Segurança, Armazenamento e Retenção
            </h2>
            <p className="mb-3">
              Implementamos medidas técnicas e administrativas aptas a proteger os dados pessoais contra acessos não autorizados e situações acidentais ou ilícitas de destruição, perda, alteração ou vazamento:
            </p>
            <ul className="space-y-2 mb-4 text-sm text-[#5A5A6A]">
              <li>• Criptografia de ponta a ponta em trânsito através de protocolo HTTPS / SSL;</li>
              <li>• Controles de acesso restrito e autenticado ao painel administrativo da escola;</li>
              <li>• Treinamento e compromisso de confidencialidade de toda a equipe escolar.</li>
            </ul>
            <p>
              Os dados de pré-contato são retidos durante o período necessário para responder à solicitação da família ou até que o responsável solicite sua eliminação, observados os prazos legais de retenção aplicáveis ao setor de educação infantil.
            </p>
          </section>

          {/* 8. Direitos */}
          <section id="direitos" className="scroll-mt-24 bg-white rounded-3xl p-6 md:p-10 border border-black/5 shadow-sm">
            <h2 className="text-xl md:text-2xl font-black text-[#19194D] mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#E0F4FF] text-[#1C75BC] text-sm font-black flex items-center justify-center">8</span>
              Seus Direitos como Titular e Responsável Legal
            </h2>
            <p className="mb-4">
              Em cumprimento ao Artigo 18 da LGPD, os pais e responsáveis legais podem, a qualquer momento e gratuitamente, exercer os seguintes direitos:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div className="p-3.5 rounded-xl bg-[#FDFAF6] border border-black/5 font-medium">
                ✓ Confirmação da existência de tratamento dos dados;
              </div>
              <div className="p-3.5 rounded-xl bg-[#FDFAF6] border border-black/5 font-medium">
                ✓ Acesso facilitado e transparente aos dados cadastrados;
              </div>
              <div className="p-3.5 rounded-xl bg-[#FDFAF6] border border-black/5 font-medium">
                ✓ Correção de dados incompletos, inexatos ou desatualizados;
              </div>
              <div className="p-3.5 rounded-xl bg-[#FDFAF6] border border-black/5 font-medium">
                ✓ Anonimização, bloqueio ou eliminação de dados desnecessários;
              </div>
              <div className="p-3.5 rounded-xl bg-[#FDFAF6] border border-black/5 font-medium">
                ✓ Revogação do consentimento concedido anteriormente;
              </div>
              <div className="p-3.5 rounded-xl bg-[#FDFAF6] border border-black/5 font-medium">
                ✓ Informação sobre as entidades com as quais os dados foram compartilhados.
              </div>
            </div>
          </section>

          {/* 9. Contato DPO */}
          <section id="contato-dpo" className="scroll-mt-24 bg-white rounded-3xl p-6 md:p-10 border border-[#008FC7]/30 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <span className="w-8 h-8 rounded-xl bg-[#E0F4FF] text-[#008FC7] text-sm font-black flex items-center justify-center">9</span>
              <h2 className="text-xl md:text-2xl font-black text-[#19194D]">
                Canal de Contato do Encarregado de Dados (DPO)
              </h2>
            </div>
            <p className="mb-6">
              Para exercer qualquer um dos seus direitos, tirar dúvidas sobre o tratamento de dados de sua família ou enviar comentários sobre nossos jogos educativos e canais digitais, entre em contato direto com a nossa equipe:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <a
                href="mailto:privacidade@escolajerbs.com.br"
                className="p-5 rounded-2xl bg-[#E0F4FF]/50 border border-[#008FC7]/20 flex flex-col items-center text-center hover:bg-[#E0F4FF] transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#008FC7] text-white flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Mail className="w-5 h-5" />
                </div>
                <span className="text-xs text-[#5A5A6A] font-bold uppercase tracking-wider mb-1">E-mail do DPO</span>
                <span className="text-sm font-bold text-[#19194D] break-all">privacidade@escolajerbs.com.br</span>
              </a>

              <a
                href="https://wa.me/551141885153"
                target="_blank"
                rel="noopener noreferrer"
                className="p-5 rounded-2xl bg-[#E8F5E9]/60 border border-[#2E7D32]/20 flex flex-col items-center text-center hover:bg-[#E8F5E9] transition-colors group"
              >
                <div className="w-10 h-10 rounded-xl bg-[#2E7D32] text-white flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                  <Phone className="w-5 h-5" />
                </div>
                <span className="text-xs text-[#5A5A6A] font-bold uppercase tracking-wider mb-1">Secretaria & DPO</span>
                <span className="text-sm font-bold text-[#19194D]">(11) 4188-5153</span>
              </a>

              <div className="p-5 rounded-2xl bg-[#FFF3CC]/60 border border-[#FBB03B]/20 flex flex-col items-center text-center">
                <div className="w-10 h-10 rounded-xl bg-[#FBB03B] text-white flex items-center justify-center mb-3">
                  <MapPin className="w-5 h-5" />
                </div>
                <span className="text-xs text-[#5A5A6A] font-bold uppercase tracking-wider mb-1">Atendimento Presencial</span>
                <span className="text-sm font-bold text-[#19194D]">Rua Versalhes, 150 · Carapicuíba - SP</span>
              </div>
            </div>

            <p className="text-xs text-[#5A5A6A] text-center">
              Comprometemo-nos a responder às solicitações de titulares no menor prazo possível, respeitando os prazos legais da LGPD.
            </p>
          </section>

          {/* 10. Atualizações */}
          <section id="atualizacoes" className="scroll-mt-24 bg-white rounded-3xl p-6 md:p-10 border border-black/5 shadow-sm">
            <h2 className="text-xl md:text-2xl font-black text-[#19194D] mb-4 flex items-center gap-3">
              <span className="w-8 h-8 rounded-xl bg-[#E0F4FF] text-[#1C75BC] text-sm font-black flex items-center justify-center">10</span>
              Atualizações desta Política
            </h2>
            <p className="mb-4">
              Esta Política de Privacidade poderá ser revisada periodicamente para refletir o lançamento de novas funcionalidades em nossos jogos educativos, melhorias nos serviços pedagógicos ou alterações nas legislações vigentes.
            </p>
            <p>
              Quaisquer atualizações entrarão em vigor a partir da data de publicação nesta página. Recomendamos que os responsáveis consultem periodicamente este documento.
            </p>
          </section>

        </div>

        {/* Rodapé Interno da Página */}
        <div className="mt-14 pt-8 border-t border-black/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#5A5A6A]">
          <p>© {new Date().getFullYear()} Escola JERBS · Educação que Transforma, Cuidado que Acolhe.</p>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-bold text-[#1C75BC] hover:text-[#008FC7] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Voltar à Página Principal
          </Link>
        </div>
      </main>
    </div>
  );
}
