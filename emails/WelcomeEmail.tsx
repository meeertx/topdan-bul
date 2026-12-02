import * as React from 'react';
import type { UserRole } from '@/types/database';

export interface WelcomeEmailProps {
  fullName: string;
  role: UserRole;
  appUrl: string;
}

export function WelcomeEmail({ fullName, role, appUrl }: WelcomeEmailProps) {
  const isSupplier = role === 'supplier';
  const primaryCtaUrl = isSupplier ? `${appUrl}/panel/firmam` : `${appUrl}/kesfet`;
  const primaryCtaLabel = isSupplier
    ? 'Firma Profilini Hemen Oluştur'
    : 'Onaylı Üreticileri Keşfet';
  const secondaryCtaUrl = isSupplier
    ? `${appUrl}/talepler`
    : `${appUrl}/talep-olustur`;
  const secondaryCtaLabel = isSupplier
    ? 'Açık Üretim Taleplerini İncele'
    : 'İlk Üretim Talebini (RFQ) Oluştur';

  return (
    <html lang="tr">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: '#F8FAFC',
          fontFamily:
            "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
          color: '#0F172A',
        }}
      >
        <table
          role="presentation"
          width="100%"
          cellSpacing={0}
          cellPadding={0}
          style={{ backgroundColor: '#F8FAFC', padding: '32px 16px' }}
        >
          <tbody>
            <tr>
              <td align="center">
                <table
                  role="presentation"
                  width="600"
                  cellSpacing={0}
                  cellPadding={0}
                  style={{
                    maxWidth: '600px',
                    width: '100%',
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid #E2E8F0',
                    overflow: 'hidden',
                  }}
                >
                  <tbody>
                    {/* Header / Brand Logo */}
                    <tr>
                      <td
                        style={{
                          backgroundColor: '#0F172A',
                          padding: '28px 32px',
                          borderBottom: '4px solid #2563EB',
                        }}
                      >
                        <table role="presentation" cellSpacing={0} cellPadding={0}>
                          <tbody>
                            <tr>
                              <td
                                style={{
                                  width: '40px',
                                  height: '40px',
                                  borderRadius: '10px',
                                  backgroundColor: '#1E3A8A',
                                  border: '1px solid #3B82F6',
                                  textAlign: 'center',
                                  verticalAlign: 'middle',
                                  color: '#FFFFFF',
                                  fontWeight: 800,
                                  fontSize: '20px',
                                }}
                              >
                                T
                              </td>
                              <td style={{ paddingLeft: '12px' }}>
                                <div
                                  style={{
                                    fontSize: '22px',
                                    lineHeight: '24px',
                                    letterSpacing: '-0.02em',
                                  }}
                                >
                                  <span style={{ color: '#FFFFFF', fontWeight: 700 }}>
                                    Topdan
                                  </span>
                                  <span style={{ color: '#60A5FA', fontWeight: 800 }}>
                                    Bul
                                  </span>
                                </div>
                                <div
                                  style={{
                                    fontSize: '12px',
                                    color: '#CBD5E1',
                                    marginTop: '2px',
                                  }}
                                >
                                  Üreticiyi Bul, Doğrudan Bağlan.
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>

                    {/* Body */}
                    <tr>
                      <td style={{ padding: '32px' }}>
                        <div
                          style={{
                            display: 'inline-block',
                            backgroundColor: '#EFF6FF',
                            color: '#1E3A8A',
                            border: '1px solid #DBEAFE',
                            borderRadius: '9999px',
                            padding: '4px 12px',
                            fontSize: '12px',
                            fontWeight: 600,
                            marginBottom: '16px',
                          }}
                        >
                          {isSupplier
                            ? 'Üretici / Tedarikçi Hesabı Aktif'
                            : 'Marka / Alıcı Hesabı Aktif'}
                        </div>

                        <h1
                          style={{
                            margin: '0 0 12px 0',
                            fontSize: '24px',
                            lineHeight: '32px',
                            color: '#0F172A',
                            fontWeight: 700,
                          }}
                        >
                          Hoş Geldiniz, {fullName}!
                        </h1>

                        <p
                          style={{
                            margin: '0 0 20px 0',
                            fontSize: '15px',
                            lineHeight: '24px',
                            color: '#475569',
                          }}
                        >
                          İstanbul Merter, Güngören, Zeytinburnu, Laleli ve Osmanbey
                          tekstil ekosistemini dijitalleştiren <strong>TopdanBul</strong>{' '}
                          ağına katıldınız. Aracısız ve komisyonsuz B2B tekstil
                          ticareti için her şey hazır.
                        </p>

                        <table
                          role="presentation"
                          width="100%"
                          cellSpacing={0}
                          cellPadding={0}
                          style={{
                            backgroundColor: '#F8FAFC',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            marginBottom: '24px',
                          }}
                        >
                          <tbody>
                            <tr>
                              <td style={{ padding: '20px' }}>
                                <div
                                  style={{
                                    fontSize: '14px',
                                    fontWeight: 700,
                                    color: '#1E3A8A',
                                    marginBottom: '10px',
                                  }}
                                >
                                  Hızlı Başlangıç Adımları:
                                </div>
                                {isSupplier ? (
                                  <ul
                                    style={{
                                      margin: 0,
                                      paddingLeft: '18px',
                                      color: '#334155',
                                      fontSize: '14px',
                                      lineHeight: '24px',
                                    }}
                                  >
                                    <li>
                                      Dükkân veya atölye vitrininizi oluşturup MOQ ve
                                      kapasitenizi ekleyin.
                                    </li>
                                    <li>
                                      Uzmanlık kategorilerinizi ve çalıştığınız kumaşları
                                      işaretleyin.
                                    </li>
                                    <li>
                                      Açık üretim taleplerine doğrudan fiyat ve termin
                                      teklifi gönderin.
                                    </li>
                                  </ul>
                                ) : (
                                  <ul
                                    style={{
                                      margin: 0,
                                      paddingLeft: '18px',
                                      color: '#334155',
                                      fontSize: '14px',
                                      lineHeight: '24px',
                                    }}
                                  >
                                    <li>
                                      Düşük MOQ filtreleri ve Merter haritasıyla onaylı
                                      atölyeleri keşfedin.
                                    </li>
                                    <li>
                                      Tek tıkla WhatsApp üzerinden üreticilerle doğrudan
                                      görüşün.
                                    </li>
                                    <li>
                                      Üretim Talebi (RFQ) açın, uzman atölyelerden karşılaştırmalı
                                      teklif toplayın.
                                    </li>
                                  </ul>
                                )}
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        {/* CTA Buttons */}
                        <table role="presentation" cellSpacing={0} cellPadding={0}>
                          <tbody>
                            <tr>
                              <td style={{ paddingRight: '12px', paddingBottom: '10px' }}>
                                <a
                                  href={primaryCtaUrl}
                                  style={{
                                    display: 'inline-block',
                                    backgroundColor: '#2563EB',
                                    color: '#FFFFFF',
                                    textDecoration: 'none',
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    padding: '12px 22px',
                                    borderRadius: '10px',
                                  }}
                                >
                                  {primaryCtaLabel}
                                </a>
                              </td>
                              <td style={{ paddingBottom: '10px' }}>
                                <a
                                  href={secondaryCtaUrl}
                                  style={{
                                    display: 'inline-block',
                                    backgroundColor: '#EFF6FF',
                                    color: '#1E3A8A',
                                    border: '1px solid #DBEAFE',
                                    textDecoration: 'none',
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    padding: '11px 20px',
                                    borderRadius: '10px',
                                  }}
                                >
                                  {secondaryCtaLabel}
                                </a>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </td>
                    </tr>

                    {/* Footer */}
                    <tr>
                      <td
                        style={{
                          backgroundColor: '#F8FAFC',
                          padding: '20px 32px',
                          borderTop: '1px solid #E2E8F0',
                          fontSize: '12px',
                          color: '#64748B',
                          lineHeight: '20px',
                        }}
                      >
                        Bu e-posta <strong>TopdanBul (topdanbul.com)</strong> üyeliğiniz
                        kapsamında gönderilmiştir. İstanbul Merter B2B Tekstil Keşif ve
                        Eşleştirme Platformu.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </td>
            </tr>
          </tbody>
        </table>
      </body>
    </html>
  );
}

export default WelcomeEmail;
