export function formatProjectBrief({ brief, reference, services, relatedWork }: { brief: string; reference: string; services: string[]; relatedWork?: string }) {
  return `Savtech project brief\n\n${brief.trim()}\n\n${reference.trim() ? `Inspired by: ${reference.trim()}\n` : ''}Selected services: ${services.join(', ') || 'To discuss'}\n${relatedWork ? `Related work: ${relatedWork}\n` : ''}`;
}
