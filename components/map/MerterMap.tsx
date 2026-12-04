'use client';

import * as React from 'react';
import 'leaflet/dist/leaflet.css';
import { Loader2, MapPin } from 'lucide-react';
import {
  COMPANY_TYPE_LABEL_MAP,
  MERTER_DEFAULT_COORDS,
} from '@/lib/constants';
import { buildWhatsAppUrl, formatNumber } from '@/lib/utils';
import type { CompanyType } from '@/types/database';

export interface MapCompanyItem {
  id: string;
  slug: string;
  name: string;
  company_type: CompanyType;
  district: string;
  neighborhood: string | null;
  min_order_qty: number;
  is_verified: boolean;
  whatsapp_number: string;
  latitude: number | null;
  longitude: number | null;
}

export interface MerterMapProps {
  companies: MapCompanyItem[];
  heightClass?: string;
  singleFocus?: boolean;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function MerterMap({
  companies,
  heightClass = 'h-[520px]',
  singleFocus = false,
}: MerterMapProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const [ready, setReady] = React.useState(false);

  const validCompanies = React.useMemo(
    () =>
      companies.filter(
        (c): c is MapCompanyItem & { latitude: number; longitude: number } =>
          typeof c.latitude === 'number' &&
          typeof c.longitude === 'number' &&
          !Number.isNaN(c.latitude) &&
          !Number.isNaN(c.longitude)
      ),
    [companies]
  );

  React.useEffect(() => {
    let active = true;
    let mapInstance: import('leaflet').Map | null = null;

    async function initMap() {
      if (!containerRef.current) return;
      const L = (await import('leaflet')).default;
      if (!active || !containerRef.current) return;

      const initialCenter: [number, number] =
        validCompanies.length > 0
          ? [validCompanies[0].latitude, validCompanies[0].longitude]
          : [MERTER_DEFAULT_COORDS.lat, MERTER_DEFAULT_COORDS.lng];

      mapInstance = L.map(containerRef.current, {
        center: initialCenter,
        zoom: singleFocus ? 15 : 13,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(mapInstance);

      const boundsPoints: Array<[number, number]> = [];
      const placedCoords: Array<[number, number]> = [];

      for (const company of validCompanies) {
        let markerLat = company.latitude;
        let markerLng = company.longitude;

        // Çok yakın koordinatlı Merter pinlerinin üst üste binmesini önleyen hafif dairesel ayrıştırma
        if (!singleFocus) {
          let nearbyIndex = 0;
          for (const [pLat, pLng] of placedCoords) {
            const dist = Math.hypot(markerLat - pLat, markerLng - pLng);
            if (dist < 0.0045) {
              nearbyIndex += 1;
            }
          }
          if (nearbyIndex > 0) {
            const angle = (nearbyIndex * 2 * Math.PI) / 6;
            const radius = 0.0028 * Math.ceil(nearbyIndex / 6);
            markerLat = Number((markerLat + Math.sin(angle) * radius).toFixed(6));
            markerLng = Number((markerLng + Math.cos(angle) * radius * 1.25).toFixed(6));
          }
        }

        placedCoords.push([markerLat, markerLng]);
        boundsPoints.push([markerLat, markerLng]);

        const fillColor = company.is_verified ? '#2563EB' : '#1E3A8A';
        const ringColor =
          company.company_type === 'kumas_tedarikci' ? '#0284C7' : '#DBEAFE';

        const icon = L.divIcon({
          className: 'topdanbul-map-marker',
          html: `
            <div style="position:relative;display:flex;align-items:center;justify-content:center;width:36px;height:36px;">
              <svg width="36" height="36" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 3px 6px rgba(15,23,42,0.28));">
                <path d="M18 3C11.3726 3 6 8.37258 6 15C6 23.25 18 33 18 33C18 33 30 23.25 30 15C30 8.37258 24.6274 3 18 3Z" fill="${fillColor}" stroke="#FFFFFF" stroke-width="2.2"/>
                <circle cx="18" cy="14.5" r="4.8" fill="#FFFFFF"/>
                <circle cx="18" cy="14.5" r="2.2" fill="${ringColor}"/>
              </svg>
            </div>
          `,
          iconSize: [36, 36],
          iconAnchor: [18, 34],
          popupAnchor: [0, -30],
        });

        const waUrl = buildWhatsAppUrl({
          phone: company.whatsapp_number,
          companyName: company.name,
        });

        const verifiedBadge = company.is_verified
          ? `<span style="color:#0284C7;font-size:10px;font-weight:700;">&#10003; Onaylı</span>`
          : '';

        const popupHtml = `
          <div style="padding:12px;min-width:210px;max-width:260px;font-family:Inter,system-ui,sans-serif;">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;">
              <span style="background:#EFF6FF;color:#1E3A8A;border-radius:6px;padding:2px 8px;font-size:10px;font-weight:700;">
                ${escapeHtml(COMPANY_TYPE_LABEL_MAP[company.company_type])}
              </span>
              ${verifiedBadge}
            </div>
            <div style="font-size:14px;font-weight:700;color:#0F172A;line-height:1.3;">
              ${escapeHtml(company.name)}
            </div>
            <div style="margin-top:4px;font-size:12px;color:#64748B;">
              ${escapeHtml(company.district)}${company.neighborhood ? `, ${escapeHtml(company.neighborhood)}` : ''}
            </div>
            <div style="margin-top:6px;font-size:12px;font-weight:600;color:#334155;">
              Min. Sipariş: ${formatNumber(company.min_order_qty)} Adet
            </div>
            <div style="margin-top:12px;display:flex;gap:8px;">
              <a href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer" style="flex:1;text-align:center;background:#16A34A;color:#FFFFFF;text-decoration:none;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:600;">
                WhatsApp
              </a>
              <a href="/firma/${encodeURIComponent(company.slug)}" style="text-align:center;background:#FFFFFF;color:#0F172A;border:1px solid #E2E8F0;text-decoration:none;border-radius:8px;padding:7px 10px;font-size:12px;font-weight:600;">
                Detay
              </a>
            </div>
          </div>
        `;

        L.marker([markerLat, markerLng], { icon })
          .addTo(mapInstance)
          .bindPopup(popupHtml);
      }

      if (boundsPoints.length > 1 && !singleFocus) {
        mapInstance.fitBounds(L.latLngBounds(boundsPoints), {
          padding: [48, 48],
          maxZoom: 15,
        });
      }

      setReady(true);
    }

    void initMap();

    return () => {
      active = false;
      if (mapInstance) {
        mapInstance.remove();
        mapInstance = null;
      }
    };
  }, [validCompanies, singleFocus]);

  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-slate-200 bg-brand-soft shadow-card ${heightClass}`}
    >
      <div ref={containerRef} className="h-full w-full" />

      {!ready && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-brand-soft/90 text-brand-corporate">
          <Loader2 className="h-7 w-7 animate-spin text-brand-primary" />
          <span className="mt-2 text-xs font-semibold">
            Merter Tekstil Haritası Yükleniyor...
          </span>
        </div>
      )}

      <div className="pointer-events-none absolute bottom-2.5 left-2.5 z-[25] inline-flex items-center gap-1.5 rounded-lg bg-white/95 px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-brand-navy shadow-md border border-slate-200 max-w-[calc(100%-9.5rem)]">
        <MapPin className="h-3.5 w-3.5 shrink-0 text-brand-primary" />
        <span className="truncate">{validCompanies.length} tedarikçi</span>
      </div>
    </div>
  );
}

export default MerterMap;
