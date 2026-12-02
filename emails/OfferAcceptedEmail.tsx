import * as React from 'react';
import { formatNumber, formatTRY } from '@/lib/utils';

export interface OfferAcceptedEmailProps {
  supplierName: string;
  companyName: string;
  requestTitle: string;
  quantity: number;
  buyerName: string;
  buyerCompanyName: string | null;
  buyerPhone: string | null;
  estimatedUnitPrice: number;
  estimatedDays: number;
  appUrl: string;
}

export function OfferAcceptedEmail({
  supplierName,
  companyName,
  requestTitle,
  quantity,
  buyerName,
  buyerCompanyName,
  buyerPhone,
  estimatedUnitPrice,
  estimatedDays,
  appUrl,
}: OfferAcceptedEmailProps) {
  const offersUrl = `${appUrl}/panel/tekliflerim`;
  const buyerLabel = buyerCompanyName?.trim()
    ? `${buyerCompanyName} (${buyerName})`
    : buyerName;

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
                    <tr>
                      <td
                        style={{
                          backgroundColor: '#0F172A',
                          padding: '24px 32px',
                          borderBottom: '4px solid #16A34A',
                        }}
                      >
                        <div style={{ fontSize: '20px', letterSpacing: '-0.02em' }}>
                          <span style={{ color: '#FFFFFF', fontWeight: 700 }}>
                            Topdan
                          </span>
                          <span style={{ color: '#60A5FA', fontWeight: 800 }}>
                            Bul
                          </span>
                          <span
                            style={{
                              color: '#86EFAC',
                              fontSize: '13px',
                              fontWeight: 600,
                              marginLeft: '12px',
                            }}
                          >
                            Teklifiniz Kabul Edildi
                          </span>
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td style={{ padding: '32px' }}>
                        <p
                          style={{
                            margin: '0 0 12px 0',
                            fontSize: '15px',
                            color: '#475569',
                          }}
                        >
                          Merhaba <strong>{supplierName}</strong> ({companyName}),
                        </p>

                        <h1
                          style={{
                            margin: '0 0 10px 0',
                            fontSize: '22px',
                            lineHeight: '30px',
                            color: '#0F172A',
                            fontWeight: 700,
                          }}
                        >
                          Tebrikler! Verdiğiniz Teklif Marka Sahibi Tarafından
                          Kabul Edildi
                        </h1>

                        <p
                          style={{
                            margin: '0 0 22px 0',
                            fontSize: '14px',
                            color: '#64748B',
                          }}
                        >
                          Talep:{' '}
                          <strong style={{ color: '#0F172A' }}>
                            {requestTitle}
                          </strong>
                        </p>

                        <table
                          role="presentation"
                          width="100%"
                          cellSpacing={0}
                          cellPadding={0}
                          style={{
                            backgroundColor: '#F0FDF4',
                            border: '1px solid #BBF7D0',
                            borderRadius: '12px',
                            marginBottom: '22px',
                          }}
                        >
                          <tbody>
                            <tr>
                              <td style={{ padding: '20px' }}>
                                <div
                                  style={{
                                    fontSize: '13px',
                                    color: '#166534',
                                    fontWeight: 700,
                                    marginBottom: '12px',
                                  }}
                                >
                                  ALICI MARKA: {buyerLabel}
                                </div>

                                <table
                                  role="presentation"
                                  width="100%"
                                  cellSpacing={0}
                                  cellPadding={0}
                                >
                                  <tbody>
                                    <tr>
                                      <td
                                        style={{
                                          backgroundColor: '#FFFFFF',
                                          borderRadius: '10px',
                                          padding: '12px 14px',
                                          border: '1px solid #DCFCE7',
                                          width: '32%',
                                        }}
                                      >
                                        <div
                                          style={{
                                            fontSize: '11px',
                                            color: '#64748B',
                                            fontWeight: 600,
                                          }}
                                        >
                                          BİRİM FİYAT
                                        </div>
                                        <div
                                          style={{
                                            fontSize: '17px',
                                            color: '#1E3A8A',
                                            fontWeight: 800,
                                            marginTop: '4px',
                                          }}
                                        >
                                          {formatTRY(estimatedUnitPrice)}
                                        </div>
                                      </td>
                                      <td style={{ width: '2%' }} />
                                      <td
                                        style={{
                                          backgroundColor: '#FFFFFF',
                                          borderRadius: '10px',
                                          padding: '12px 14px',
                                          border: '1px solid #DCFCE7',
                                          width: '32%',
                                        }}
                                      >
                                        <div
                                          style={{
                                            fontSize: '11px',
                                            color: '#64748B',
                                            fontWeight: 600,
                                          }}
                                        >
                                          ADET / MİKTAR
                                        </div>
                                        <div
                                          style={{
                                            fontSize: '17px',
                                            color: '#0F172A',
                                            fontWeight: 800,
                                            marginTop: '4px',
                                          }}
                                        >
                                          {formatNumber(quantity)}
                                        </div>
                                      </td>
                                      <td style={{ width: '2%' }} />
                                      <td
                                        style={{
                                          backgroundColor: '#FFFFFF',
                                          borderRadius: '10px',
                                          padding: '12px 14px',
                                          border: '1px solid #DCFCE7',
                                          width: '32%',
                                        }}
                                      >
                                        <div
                                          style={{
                                            fontSize: '11px',
                                            color: '#64748B',
                                            fontWeight: 600,
                                          }}
                                        >
                                          TERMİN
                                        </div>
                                        <div
                                          style={{
                                            fontSize: '17px',
                                            color: '#0F172A',
                                            fontWeight: 800,
                                            marginTop: '4px',
                                          }}
                                        >
                                          {estimatedDays} Gün
                                        </div>
                                      </td>
                                    </tr>
                                  </tbody>
                                </table>

                                {buyerPhone && (
                                  <p
                                    style={{
                                      margin: '14px 0 0 0',
                                      fontSize: '13px',
                                      color: '#166534',
                                    }}
                                  >
                                    Alıcı İletişim Numarası:{' '}
                                    <strong>{buyerPhone}</strong>
                                  </p>
                                )}
                              </td>
                            </tr>
                          </tbody>
                        </table>

                        <a
                          href={offersUrl}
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
                          Tekliflerim Paneline Git
                        </a>
                      </td>
                    </tr>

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
                        TopdanBul • %0 Komisyon, Doğrudan Üretici Bağlantısı.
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

export default OfferAcceptedEmail;
