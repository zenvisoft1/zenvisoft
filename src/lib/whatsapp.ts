const DEFAULT_WHATSAPP_MESSAGE =
  "Hello Zenvisoft team, I'd like to discuss an idea and book a free call.";

export function getWhatsAppLink(
  message: string = DEFAULT_WHATSAPP_MESSAGE
): string {
  const rawNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() ?? '';
  const number = rawNumber.replace(/\D/g, '');

  if (!number) {
    if (process.env.NODE_ENV === 'development') {
      console.warn(
        '[Zenvisoft] NEXT_PUBLIC_WHATSAPP_NUMBER is missing. Falling back to "/contact".'
      );
    }
    return '/contact';
  }

  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

