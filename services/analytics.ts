export const MEASUREMENT_ID = 'G-XD9K3J6TYK';

type AnalyticsEvent =
  | { name: 'select_turma'; turma_id: string; turma_nome: string }
  | { name: 'generate_lead' }
  | { name: 'whatsapp_click'; origem: 'hero' | 'flutuante' | 'contato' | 'apos_formulario' };

export function trackAnalyticsEvent(event: AnalyticsEvent) {
  if (
    typeof window === 'undefined' ||
    window['ga-disable-G-XD9K3J6TYK'] !== false ||
    typeof window.gtag !== 'function'
  ) return;

  const { name, ...parameters } = event;
  try {
    window.gtag('event', name, { send_to: MEASUREMENT_ID, ...parameters });
  } catch (error) {
    console.error('Não foi possível registrar o evento do Analytics:', error);
  }
}
