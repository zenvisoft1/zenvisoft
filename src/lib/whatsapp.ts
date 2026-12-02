const DEFAULT_WHATSAPP_MESSAGE =
  "Hello Zenvisoft team, I'd like to discuss an idea and book a free call.";

function sanitizeWhatsAppDigits(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '8801XXXXXXXXX') return '';
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 8 && digits.length <= 15 ? digits : '';
}

export function getWhatsAppLink(
  message: string = DEFAULT_WHATSAPP_MESSAGE,
  numberOverride?: string | null
): string {
  const number =
    sanitizeWhatsAppDigits(numberOverride) ||
    sanitizeWhatsAppDigits(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER);

  if (!number) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        '[Zenvisoft] WhatsApp number is not configured in Site Settings or NEXT_PUBLIC_WHATSAPP_NUMBER. Falling back to "/contact".'
      );
    }
    return '/contact';
  }

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

/**
 * Formats a digits-only international WhatsApp/phone number for human-readable UI display
 * (e.g. "8801571320243" -> "+880 1571-320243", "14155550199" -> "+1 415-555-0199").
 */
export function formatWhatsAppDisplay(rawDigits?: string | null): string {
  const digits = sanitizeWhatsAppDigits(rawDigits);
  if (!digits) return '';

  // Bangladesh (+880 1XXX-XXXXXX)
  if (digits.startsWith('880') && digits.length === 13) {
    return `+880 ${digits.slice(3, 7)}-${digits.slice(7)}`;
  }

  // US / Canada (+1 XXX-XXX-XXXX)
  if (digits.startsWith('1') && digits.length === 11) {
    return `+1 ${digits.slice(1, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}`;
  }

  // United Kingdom (+44 XXXX XXXXXX)
  if (digits.startsWith('44') && digits.length === 12) {
    return `+44 ${digits.slice(2, 6)} ${digits.slice(6)}`;
  }

  // UAE (+971 XX XXX XXXX)
  if (digits.startsWith('971') && digits.length === 12) {
    return `+971 ${digits.slice(3, 5)} ${digits.slice(5, 8)} ${digits.slice(8)}`;
  }

  // Generic international grouping (+CC/CCC XXXX-XXXX...)
  if (digits.length >= 12) {
    const cc = digits.slice(0, 3);
    const mid = digits.slice(3, 7);
    const tail = digits.slice(7);
    return `+${cc} ${mid}-${tail}`;
  }

  if (digits.length >= 10) {
    const cc = digits.slice(0, 2);
    const mid = digits.slice(2, 6);
    const tail = digits.slice(6);
    return `+${cc} ${mid}-${tail}`;
  }

  return `+${digits}`;
}
