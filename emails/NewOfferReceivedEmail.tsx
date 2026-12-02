import * as React from 'react';
import { buildWhatsAppUrl, formatTRY } from '@/lib/utils';

export interface NewOfferReceivedEmailProps {
  buyerName: string;
  requestTitle: string;
  companyName: string;
  companyDistrict: string;
  companyVerified: boolean;
  companyWhatsapp: string;
  estimatedUnitPrice: number;
  estimatedDays: number;
  message: string;
  appUrl: string;
}

export function NewOfferReceivedEmail({
  buyerName,
  requestTitle,
  companyName,
  companyDistrict,
  companyVerified,
  companyWhatsapp,
  estimatedUnitPrice,
  estimatedDays,
  message,
  appUrl,
}: NewOfferReceivedEmailProps) {
  const panelUrl = `${appUrl}/panel/taleplerim`;
  const whatsappUrl = buildWhatsAppUrl({
    phone: companyWhatsapp,
    companyName,
    customMessage: `Merhaba ${companyName}, TopdanBul üzerindeki "${requestTitle}" talebime verdiğiniz teklif hakkında görüşmek istiyorum.`,
  });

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
                    {/* Header */}
                    <tr>
                      <td
                        style={{
                          backgroundColor: '#0F172A',
                          padding: '24px 32px',
                          borderBottom: '4px solid #2563EB',
                        }}
                      >
                        <div style={{ fontSize: '20px', letterSpacing: '-0.02em' }}>
                          <span style={{ color: '#FFFFFF', fontWeight: 700 }}>
                            Topdan
                          </span>
                          <span style={{ color: '#60A5FA', fontWeight: 800 }}>Bul</span>
                          <span
                            style={{
                              color: '#94A3B8',
                              fontSize: '13px',
                              fontWeight: 500,
                              marginLeft: '12px',
                            }}
                          >
                            Yeni Teklif Bildirimi
                          </span>
                        </div>
                      </td>
                    </tr>

                    {/* Body */}
                    <tr>
                      <td style={{ padding: '32px' }}>
                        <p
                          style={{
                            margin: '0 0 12px 0',
                            fontSize: '15px',
                            color: '#475569',
                          }}
                        >
                          Merhaba <strong>{buyerName}</strong>,
                        </p>

                        <h1
                          style={{
                            margin: '0 0 8px 0',
                            fontSize: '22px',
                            lineHeight: '30px',
                            color: '#0F172A',
                            fontWeight: 700,
                          }}
                        >
                          Talebini İnceleyen Bir Üreticiden Teklif Geldi!
                        </h1>

                        <p
                          style={{
                            margin: '0 0 22px 0',
                            fontSize: '14px',
                            color: '#64748B',
                          }}
                        >
                          Talep: <strong style={{ color: '#0F172A' }}>{requestTitle}</strong>
                        </p>

                        {/* Offer Card */}
                        <table
                          role="presentation"
                          width="100%"
                          cellSpacing={0}
                          cellPadding={0}
                          style={{
                            backgroundColor: '#EFF6FF',
                            border: '1px solid #DBEAFE',
                            borderRadius: '12px',
                            marginBottom: '22px',
                          }}
                        >
                          <tbody>
                            <tr>
                              <td style={{ padding: '20px' }}>
                                <div
                                  style={{
                                    fontSize: '17px',
                                    fontWeight: 700,
                                    color: '#0F172A',
                                  }}
                                >
                                  {companyName}{' '}
                                  {companyVerified && (
                                    <span
                                      style={{
                                        display: 'inline-block',
                                        backgroundColor: '#0284C7',
                                        color: '#FFFFFF',
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        padding: '2px 8px',
                                        borderRadius: '9999px',
                                        verticalAlign: 'middle',
                                        marginLeft: '6px',
                                      }}
                                    >
                                      Onaylı Firma
                                    </span>
                                  )}
                                </div>
                                <div
                                  style={{
                                    fontSize: '13px',
                                    color: '#475569',
                                    marginTop: '4px',
                                    marginBottom: '16px',
                                  }}
                                >
                                  Bölge: {companyDistrict}, İstanbul
                                </div>

                                <table role="presentation" width="100%" cellSpacing={0} cellPadding={0}>
                                  <tbody>
                                    <tr>
                                      <td
                                        style={{
                                          backgroundColor: '#FFFFFF',
                                          borderRadius: '10px',
                                          padding: '12px 14px',
                                          border: '1px solid #DBEAFE',
                                          width: '48%',
                                        }}
                                      >
                                        <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                                          TAHMİNİ BİRİM FİYAT
                                        </div>
                                        <div style={{ fontSize: '19px', color: '#1E3A8A', fontWeight: 800, marginTop: '4px' }}>
                                          {formatTRY(estimatedUnitPrice)}
                                        </div>
                                      </td>
                                      <td style={{ width: '4%' }} />
                                      <td
                                        style={{
                                          backgroundColor: '#FFFFFF',
                                          borderRadius: '10px',
                                          padding: '12px 14px',
                                          border: '1px solid #DBEAFE',
                                          width: '48%',
                                        }}
                                      >
                                        <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                                          TAHMİNİ TESLİM SÜRESİ
                                        </div>
                                        <div style={{ fontSize: '19px', color: '#0F172A', fontWeight: 800, marginTop: '4px' }}>
                                          {estimatedDays} Gün
                                        </div>
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>

                                <div
                                  style={{
                                    marginTop: '16px',
                                    padding: '14px',
                                    backgroundColor: '#FFFFFF',
                                    borderRadius: '10px',
                                    border: '1px solid #E2E8F0',
                                    fontSize: '14px',
                                    lineHeight: '22px',
                                    color: '#334155',
                                  }}
                                >
                                  <div
                                    style={{
                                      fontSize: '11px',
                                      fontWeight: 700,
                                      color: '#64748B',
                                      marginBottom: '6px',
                                    }}
                                  >
                                    ÜRETİCİ NOTU
                                  </div>
                                  {message}
                                </div>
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
                                  href={panelUrl}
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
                                  Panelde Teklifi Değerlendir
                                </a>
                              </td>
                              <td style={{ paddingBottom: '10px' }}>
                                <a
                                  href={whatsappUrl}
                                  style={{
                                    display: 'inline-block',
                                    backgroundColor: '#16A34A',
                                    color: '#FFFFFF',
                                    textDecoration: 'none',
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    padding: '12px 22px',
                                    borderRadius: '10px',
                                  }}
                                >
                                  WhatsApp ile Hemen Yaz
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
                          padding: '18px 32px',
                          borderTop: '1px solid #E2E8F0',
                          fontSize: '12px',
                          color: '#64748B',
                        }}
                      >
                        TopdanBul • Üreticiyi Bul, Doğrudan Bağlan.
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

export default NewOfferReceivedEmail;
