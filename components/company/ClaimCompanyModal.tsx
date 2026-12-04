'use client';

import * as React from 'react';
import { Building2, CheckCircle2, Mail, ShieldCheck, X } from 'lucide-react';
import { BRAND } from '@/lib/constants';
import { buildWhatsAppUrl } from '@/lib/utils';

interface ClaimCompanyModalProps {
  companyName: string;
  companySlug: string;
  companyDistrict: string;
}

export function ClaimCompanyModal({
  companyName,
  companySlug,
  companyDistrict,
}: ClaimCompanyModalProps) {
  const [open, setOpen] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);
  const [contactName, setContactName] = React.useState('');
  const [contactPhone, setContactPhone] = React.useState('');

  const mailtoHref = `mailto:${BRAND.supportEmail}?subject=${encodeURIComponent(
    `Firma Sahiplenme Talebi: ${companyName}`
  )}&body=${encodeURIComponent(
    `Merhaba TopdanBul Ekibi,\n\n"${companyName}" (${companyDistrict} — /firma/${companySlug}) profilinin yetkilisiyim. Üretici hesabıma bağlanmasını talep ediyorum.\n\nAd Soyad: ${contactName || '-'}\nTelefon: ${contactPhone || '-'}\n`
  )}`;

  const supportWaUrl = buildWhatsAppUrl({
    phone: '905320000001',
    companyName: 'TopdanBul Destek',
    customMessage: `Merhaba TopdanBul ekibi, "${companyName}" (${companyDistrict}) firma profilini sahiplenmek istiyorum. Ad Soyad: ${contactName || '-'}, Tel: ${contactPhone || '-'}`,
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!contactName.trim() || !contactPhone.trim()) return;
    setSubmitted(true);
  }

  return (
    <>
      <div className="rounded-2xl border border-dashed border-brand-soft-border bg-brand-soft/50 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Building2 className="h-5 w-5 text-brand-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-xs sm:text-sm font-bold text-brand-navy">
              Bu firma size mi ait?
            </p>
            <p className="text-xs text-slate-600">
              Profilinizi sahiplenerek bilgilerinizi güncelleyin, açık üretim
              taleplerine doğrudan teklif verin.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setOpen(true);
          }}
          className="btn-secondary shrink-0 text-xs"
        >
          <ShieldCheck className="h-3.5 w-3.5 text-brand-primary" />
          Profili Sahiplen
        </button>
      </div>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4 animate-fade-in"
          role="dialog"
          aria-modal="true"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-brand-navy">
                  Firma Profilini Sahiplenin
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  {companyName} • {companyDistrict}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Kapat"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {submitted ? (
              <div className="space-y-4 py-2">
                <div className="flex items-start gap-3 rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-emerald-900">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-bold">Doğrulama Bilgileriniz Hazır</p>
                    <p className="mt-1">
                      TopdanBul saha doğrulama ekibine WhatsApp veya e-posta
                      üzerinden tek tıkla ileterek profilinizi dakikalar içinde
                      üretici hesabınıza devralabilirsiniz.
                    </p>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <a
                    href={supportWaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-whatsapp flex-1 text-xs"
                  >
                    WhatsApp Doğrulama Başlat
                  </a>
                  <a href={mailtoHref} className="btn-secondary flex-1 text-xs">
                    <Mail className="h-3.5 w-3.5" />
                    E-Posta Gönder
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <p className="text-xs text-slate-600 leading-relaxed">
                  Hızlı doğrulama için yetkili adınızı ve firma telefon
                  numaranızı yazın. Saha ekibimiz firmanın kayıtlı WhatsApp
                  hattından onay alarak panelinizi aktif eder.
                </p>

                <div>
                  <label htmlFor="claim-name" className="b2b-label">
                    Yetkili Ad Soyad *
                  </label>
                  <input
                    id="claim-name"
                    type="text"
                    required
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="Örn: Hakan Karahan"
                    className="b2b-input"
                  />
                </div>

                <div>
                  <label htmlFor="claim-phone" className="b2b-label">
                    Firma Telefon / WhatsApp *
                  </label>
                  <input
                    id="claim-phone"
                    type="tel"
                    required
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    placeholder="0532 123 45 67"
                    className="b2b-input"
                  />
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="btn-secondary w-full sm:w-auto text-xs"
                  >
                    Vazgeç
                  </button>
                  <button type="submit" className="btn-primary w-full sm:w-auto text-xs">
                    Doğrulama Adımına Geç
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
