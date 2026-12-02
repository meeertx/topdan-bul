import * as React from 'react';
import { REQUEST_TYPE_LABEL_MAP } from '@/lib/constants';
import { formatNumber, formatTRY } from '@/lib/utils';
import type { RequestType } from '@/types/database';

export interface NewRfqNotificationEmailProps {
  supplierName: string;
  companyName: string;
  requestId: string;
  title: string;
  requestType: RequestType;
  mainCategory: string;
  quantity: number;
  targetUnitPrice: number | null;
  deadlineText: string | null;
  fabricSpecs: string | null;
  appUrl: string;
}

export function NewRfqNotificationEmail({
  supplierName,
  companyName,
  requestId,
  title,
  requestType,
  mainCategory,
  quantity,
  targetUnitPrice,
  deadlineText,
  fabricSpecs,
  appUrl,
}: NewRfqNotificationEmailProps) {
  const detailUrl = `${appUrl}/talepler/${requestId}`;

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
                            Yeni Üretim Talebi Bildirimi
                          </span>
                        </div>
                      </td>
                    </tr>

                    {/* Content */}
                    <tr>
                      <td style={{ padding: '32px' }}>
                        <p
                          style={{
                            margin: '0 0 8px 0',
                            fontSize: '14px',
                            color: '#475569',
                          }}
                        >
                          Merhaba <strong>{supplierName}</strong> ({companyName}),
                        </p>

                        <div
                          style={{
                            display: 'inline-block',
                            backgroundColor: '#EFF6FF',
                            color: '#1D4ED8',
                            border: '1px solid #DBEAFE',
                            borderRadius: '9999px',
                            padding: '4px 12px',
                            fontSize: '12px',
                            fontWeight: 700,
                            margin: '8px 0 14px 0',
                          }}
                        >
                          {mainCategory} • {REQUEST_TYPE_LABEL_MAP[requestType]}
                        </div>

                        <h1
                          style={{
                            margin: '0 0 18px 0',
                            fontSize: '21px',
                            lineHeight: '29px',
                            color: '#0F172A',
                            fontWeight: 700,
                          }}
                        >
                          {title}
                        </h1>

                        {/* Specs Grid */}
                        <table
                          role="presentation"
                          width="100%"
                          cellSpacing={0}
                          cellPadding={0}
                          style={{
                            backgroundColor: '#F8FAFC',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            marginBottom: '22px',
                          }}
                        >
                          <tbody>
                            <tr>
                              <td
                                style={{
                                  padding: '14px 18px',
                                  borderBottom: '1px solid #E2E8F0',
                                  width: '50%',
                                }}
                              >
                                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                                  TALEP ADEDİ / MİKTAR
                                </div>
                                <div style={{ fontSize: '16px', color: '#0F172A', fontWeight: 700, marginTop: '4px' }}>
                                  {formatNumber(quantity)} Adet / Kg
                                </div>
                              </td>
                              <td
                                style={{
                                  padding: '14px 18px',
                                  borderBottom: '1px solid #E2E8F0',
                                  borderLeft: '1px solid #E2E8F0',
                                  width: '50%',
                                }}
                              >
                                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                                  HEDEF BİRİM FİYAT
                                </div>
                                <div style={{ fontSize: '16px', color: '#1E3A8A', fontWeight: 700, marginTop: '4px' }}>
                                  {formatTRY(targetUnitPrice)}
                                </div>
                              </td>
                            </tr>
                            <tr>
                              <td style={{ padding: '14px 18px', width: '50%' }}>
                                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                                  TERMİN BEKLENTİSİ
                                </div>
                                <div style={{ fontSize: '14px', color: '#0F172A', fontWeight: 600, marginTop: '4px' }}>
                                  {deadlineText ?? 'Görüşülür'}
                                </div>
                              </td>
                              <td
                                style={{
                                  padding: '14px 18px',
                                  borderLeft: '1px solid #E2E8F0',
                                  width: '50%',
                                }}
                              >
                                <div style={{ fontSize: '11px', color: '#64748B', fontWeight: 600 }}>
                                  KUMAŞ / TEKNİK ÖZET
                                </div>
                                <div style={{ fontSize: '13px', color: '#334155', marginTop: '4px' }}>
                                  {fabricSpecs ?? 'Talep detayında belirtildi'}
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        <p
                          style={{
                            margin: '0 0 24px 0',
                            fontSize: '14px',
                            lineHeight: '22px',
                            color: '#475569',
                          }}
                        >
                          Bu talep firmanızın uzmanlık kategorisiyle eşleştiği için size
                          bildirilmiştir. İlk teklif veren üreticiler marka sahipleriyle
                          3 kat daha hızlı anlaşma sağlar.
                        </p>

                        <a
                          href={detailUrl}
                          style={{
                            display: 'inline-block',
                            backgroundColor: '#2563EB',
                            color: '#FFFFFF',
                            textDecoration: 'none',
                            fontWeight: 600,
                            fontSize: '15px',
                            padding: '13px 26px',
                            borderRadius: '10px',
                          }}
                        >
                          Talebi İncele ve Teklif Gönder →
                        </a>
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
                        TopdanBul • Üreticiyi Bul, Doğrudan Bağlan. ({appUrl})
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

export default NewRfqNotificationEmail;
