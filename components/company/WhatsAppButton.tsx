'use client';

import * as React from 'react';
import { MessageCircle, Phone } from 'lucide-react';
import { trackInteractionAction } from '@/actions/tracking.actions';
import {
  buildWhatsAppUrl,
  cn,
  formatPhoneDisplay,
  formatTurkishPhoneTo90,
} from '@/lib/utils';

export interface WhatsAppButtonProps {
  companyId: string;
  companyName: string;
  phoneNumber: string;
  requestId?: string | null;
  customMessage?: string;
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'px-3 py-2 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3 text-base',
} as const;

export function WhatsAppButton({
  companyId,
  companyName,
  phoneNumber,
  requestId = null,
  customMessage,
  label = 'WhatsApp ile Yaz',
  size = 'md',
  fullWidth = false,
  className,
}: WhatsAppButtonProps) {
  const href = buildWhatsAppUrl({
    phone: phoneNumber,
    companyName,
    customMessage,
  });

  function handleClick() {
    void trackInteractionAction({
      company_id: companyId,
      interaction_type: 'whatsapp_click',
      request_id: requestId,
    });
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-lg bg-[#16A34A] font-semibold text-white shadow-sm transition-colors hover:bg-[#15803D] focus:outline-none focus:ring-2 focus:ring-green-600/30 active:scale-[0.99]',
        SIZE_CLASSES[size],
        fullWidth && 'w-full',
        className
      )}
    >
      <MessageCircle className="h-4 w-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
}

export interface PhoneRevealButtonProps {
  companyId: string;
  phoneNumber: string;
  className?: string;
}

export function PhoneRevealButton({
  companyId,
  phoneNumber,
  className,
}: PhoneRevealButtonProps) {
  const [revealed, setRevealed] = React.useState(false);
  const formatted = formatPhoneDisplay(phoneNumber);
  const telHref = `tel:+${formatTurkishPhoneTo90(phoneNumber)}`;

  React.useEffect(() => {
    function handlePeerReveal(event: Event) {
      const custom = event as CustomEvent<{ companyId?: string }>;
      if (custom.detail?.companyId === companyId) {
        setRevealed(true);
      }
    }
    window.addEventListener('topdanbul:phone-revealed', handlePeerReveal);
    return () => {
      window.removeEventListener('topdanbul:phone-revealed', handlePeerReveal);
    };
  }, [companyId]);

  function handleReveal() {
    if (!revealed) {
      setRevealed(true);
      window.dispatchEvent(
        new CustomEvent('topdanbul:phone-revealed', { detail: { companyId } })
      );
      void trackInteractionAction({
        company_id: companyId,
        interaction_type: 'phone_click',
      });
    }
  }

  if (revealed) {
    return (
      <a
        href={telHref}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-lg border border-blue-200 bg-brand-soft px-4 py-2.5 text-sm font-bold text-brand-corporate hover:bg-blue-100 transition-colors',
          className
        )}
      >
        <Phone className="h-4 w-4 text-brand-primary" />
        <span>{formatted}</span>
      </a>
    );
  }

  return (
    <button
      type="button"
      onClick={handleReveal}
      className={cn('btn-secondary', className)}
    >
      <Phone className="h-4 w-4 text-brand-primary" />
      <span>Telefonu Göster</span>
    </button>
  );
}
