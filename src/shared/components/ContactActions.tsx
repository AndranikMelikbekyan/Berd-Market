import { MessageCircle, Phone } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { buildPhoneHref, buildWhatsAppHref } from '@/lib/contact';
import type { StoreContact } from '@/types/domain';

interface ContactActionsProps {
  contact: StoreContact;
  storeName: string;
  compact?: boolean;
}

export function ContactActions({ contact, storeName, compact = false }: ContactActionsProps) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <a
        href={buildPhoneHref(contact.phone)}
        className={`inline-flex items-center gap-1.5 rounded-lg bg-slate-900 font-medium text-white transition-colors hover:bg-slate-800 ${
          compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
        }`}
      >
        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{t('common.call')}</span>
      </a>

      {contact.whatsapp ? (
        <a
          href={buildWhatsAppHref(contact.whatsapp, storeName)}
          target="_blank"
          rel="noopener noreferrer"
          className={`inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 font-medium text-white transition-colors hover:bg-emerald-700 ${
            compact ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'
          }`}
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{t('common.whatsapp')}</span>
        </a>
      ) : null}
    </div>
  );
}
