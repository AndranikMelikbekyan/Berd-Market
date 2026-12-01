/**
 * Contact link helpers.
 * Platform policy: Phone and WhatsApp only (no online payments).
 */

export function sanitizePhoneForDial(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

export function sanitizePhoneForWhatsApp(phone: string): string {
  return phone.replace(/\D/g, '');
}

export function buildPhoneHref(phone: string): string {
  return `tel:${sanitizePhoneForDial(phone)}`;
}

export function buildWhatsAppHref(whatsappNumber: string, prefillText?: string): string {
  const digits = sanitizePhoneForWhatsApp(whatsappNumber);
  if (!prefillText || prefillText.trim().length === 0) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(prefillText)}`;
}
