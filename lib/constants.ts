import type { CompanyType, RequestType } from '@/types/database';

export const BRAND = {
  name: 'TopdanBul',
  domain: 'topdanbul.com',
  slogan: 'Üreticiyi Bul, Doğrudan Bağlan.',
  description:
    'İstanbul Merter, Güngören, Zeytinburnu, Laleli ve Osmanbey tekstil ekosistemindeki fason atölyeler, hazır giyim toptancıları, kumaş tedarikçileri ve baskı/nakış atölyeleriyle komisyonsuz doğrudan bağlantı kurun.',
  supportEmail: 'destek@topdanbul.com',
} as const;

export interface CompanyTypeOption {
  value: CompanyType;
  label: string;
  shortLabel: string;
  description: string;
  badgeColor: string;
}

export const COMPANY_TYPES: readonly CompanyTypeOption[] = [
  {
    value: 'fason_atolye',
    label: 'Fason Dikim Atölyesi',
    shortLabel: 'Fason Atölye',
    description: 'Kalıp, kesim, dikim ve anahtar teslim marka üretimi',
    badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
  },
  {
    value: 'toptanci',
    label: 'Hazır Giyim Toptancısı',
    shortLabel: 'Toptancı',
    description: 'Stoktan seri toptan satış ve etiket değişimi (private label)',
    badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  },
  {
    value: 'kumas_tedarikci',
    label: 'Kumaş Tedarikçisi',
    shortLabel: 'Kumaşçı',
    description: 'Top bazlı örme, dokuma, ribana ve aksesuar tedariki',
    badgeColor: 'bg-sky-50 text-sky-700 border-sky-200',
  },
  {
    value: 'baski_nakis',
    label: 'Baskı, Nakış & Etiket',
    shortLabel: 'Baskı & Nakış',
    description: 'Emprime, DTF, 3D nakış, dokuma etiket ve marka aksesuarları',
    badgeColor: 'bg-cyan-50 text-cyan-700 border-cyan-200',
  },
] as const;

export interface RequestTypeOption {
  value: RequestType;
  label: string;
  description: string;
}

export const REQUEST_TYPES: readonly RequestTypeOption[] = [
  {
    value: 'fason_uretim',
    label: 'Fason Üretim',
    description: 'Kendi kalıp veya tasarımınızla markanıza özel üretim yaptırın.',
  },
  {
    value: 'hazir_toptan',
    label: 'Hazır Toptan Alım',
    description: 'Stoktan hızlı seri alım veya özel etiketli hazır koleksiyon.',
  },
  {
    value: 'kumas_tedarik',
    label: 'Kumaş & Aksesuar Tedarik',
    description: 'Üretiminiz için metre/kg bazlı örme veya dokuma kumaş bulun.',
  },
] as const;

export interface TextileCategory {
  name: string;
  slug: string;
  description: string;
  iconName:
    | 'Shirt'
    | 'Layers'
    | 'ShoppingBag'
    | 'Scissors'
    | 'Wind'
    | 'Dumbbell'
    | 'Palette'
    | 'Tag';
  subTags: readonly string[];
}

export const MAIN_CATEGORIES: readonly TextileCategory[] = [
  {
    name: 'Oversize & Streetwear',
    slug: 'oversize-streetwear',
    description: 'Heavyweight t-shirt, 3 iplik hoodie, sweatshirt ve eşofman',
    iconName: 'Shirt',
    subTags: [
      'Oversize T-Shirt',
      'Hoodie',
      'Sweatshirt',
      'Eşofman Takımı',
      'Boxy Fit T-Shirt',
      'Unisex Hoodie',
      'Zip Hoodie',
    ],
  },
  {
    name: 'T-Shirt & Penye',
    slug: 'tshirt-penye',
    description: 'Basic penye, polo yaka, atlet ve örme üst giyim grupları',
    iconName: 'Tag',
    subTags: [
      'Basic T-Shirt',
      'Boxy Fit T-Shirt',
      'Polo Yaka',
      'Heavyweight Tee',
      'Crop Top',
      'Uzun Kollu Penye',
    ],
  },
  {
    name: 'Denim & Kot',
    slug: 'denim-kot',
    description: 'Baggy jean, straight kot, denim ceket ve kargo pantolon',
    iconName: 'Scissors',
    subTags: [
      'Baggy Jean',
      'Straight Jean',
      'Denim Ceket',
      'Kargo Pantolon',
      'Denim Şort',
      'Eskitme Yıkama',
    ],
  },
  {
    name: 'Kadın Hazır Giyim',
    slug: 'kadin-hazir-giyim',
    description: 'Keten takım, blazer ceket, elbise, bluz ve butik koleksiyon',
    iconName: 'ShoppingBag',
    subTags: [
      'Blazer Ceket',
      'Keten Takım',
      'Elbise',
      'Takım Elbise',
      'Krop & Bluz',
      'Gömlek',
      'Triko Elbise',
      'Abiye',
    ],
  },
  {
    name: 'Dış Giyim & Mont',
    slug: 'dis-giyim-mont',
    description: 'Kaşe kaban, şişme mont, trençkot ve bomber ceket',
    iconName: 'Wind',
    subTags: [
      'Kaşe Kaban',
      'Şişme Mont',
      'Trençkot',
      'Bomber Ceket',
      'Deri Ceket',
      'Yelek',
    ],
  },
  {
    name: 'Spor & Activewear',
    slug: 'spor-activewear',
    description: 'Tayt, spor sütyeni, dry-fit koşu ve yoga koleksiyonları',
    iconName: 'Dumbbell',
    subTags: [
      'Tayt',
      'Spor Sütyeni',
      'Dry-Fit Tişört',
      'Eşofman',
      'Şort',
      'Seamless Set',
    ],
  },
  {
    name: 'Kumaş & Tekstil',
    slug: 'kumas-tekstil',
    description: 'Örme süprem, 3 iplik, doğal keten, poplin ve ribana depoları',
    iconName: 'Layers',
    subTags: [
      'Örme Kumaş',
      'Dokuma Kumaş',
      'Ribana & Kaşkorse',
      'Stok Kartela',
      'Doğal Keten',
      'Gömleklik Poplin',
    ],
  },
  {
    name: 'Baskı & Nakış',
    slug: 'baski-nakis',
    description: 'Emprime, puff kabartma, DTF transfer, 3D nakış ve dokuma etiket',
    iconName: 'Palette',
    subTags: [
      'Emprime Baskı',
      'Puff Kabartma',
      '3D Nakış',
      'DTF Baskı',
      'Dokuma Etiket',
      'Jakron Etiket',
      'Nakış Arma',
      'Yıkama Talimatı',
    ],
  },
] as const;

export const FABRIC_TYPES: readonly string[] = [
  '20/1 Süprem',
  '24/1 Penye Süprem',
  '30/1 Süprem',
  '3 İplik Şardonlu',
  '3 İplik Diagona',
  '2 İplik',
  'İnterlok',
  'Ribana & Kaşkorse',
  '%100 Pamuk Denim',
  'Selvedge Denim',
  'Gabardin',
  'Keten',
  'Poplin',
  'Viskon',
  'Krep',
  'Saten',
  'Triko',
  'Kaşe',
  'Bondit',
  'Likralı Dalgıç',
  'Mikro Polyester',
  'Kanvas',
  'Suni Deri',
] as const;

export interface DistrictOption {
  name: string;
  lat: number;
  lng: number;
  highlight: string;
}

export const ISTANBUL_DISTRICTS: readonly DistrictOption[] = [
  {
    name: 'Merter',
    lat: 41.0082,
    lng: 28.8852,
    highlight: 'Fason, Streetwear & Toptan Merkezi',
  },
  {
    name: 'Güngören',
    lat: 41.0168,
    lng: 28.8795,
    highlight: 'Büyük Ölçekli Dikim & Denim Atölyeleri',
  },
  {
    name: 'Zeytinburnu',
    lat: 40.9945,
    lng: 28.9025,
    highlight: 'Kumaşçılar Çarşısı & Deri Tedarik',
  },
  {
    name: 'Laleli',
    lat: 41.0094,
    lng: 28.9562,
    highlight: 'İhracat Toptan & Dış Giyim',
  },
  {
    name: 'Osmanbey',
    lat: 41.0532,
    lng: 28.9881,
    highlight: 'Kadın Giyim, Abiye & Butik Koleksiyon',
  },
  {
    name: 'Bayrampaşa',
    lat: 41.0361,
    lng: 28.9114,
    highlight: 'Triko & Örme Üretim Atölyeleri',
  },
  {
    name: 'Yenibosna',
    lat: 40.9953,
    lng: 28.8286,
    highlight: 'İhracat Fabrikaları & Baskı Parkurları',
  },
  {
    name: 'Bağcılar',
    lat: 41.0392,
    lng: 28.8567,
    highlight: 'Yüksek Kapasiteli Fason & Kesimhaneler',
  },
] as const;

export const MOQ_RANGES = [
  { label: 'Tümü', value: 0 },
  { label: 'Max 30 Adet (Çok Düşük)', value: 30 },
  { label: 'Max 50 Adet (Yeni Marka)', value: 50 },
  { label: 'Max 100 Adet', value: 100 },
  { label: 'Max 250 Adet', value: 250 },
  { label: 'Max 500 Adet', value: 500 },
] as const;

export const DEADLINE_OPTIONS = [
  'Acil (1 Hafta)',
  '10 Gün İçinde',
  '2 Hafta İçinde',
  '3 Hafta İçinde',
  '4 Hafta İçinde',
  '5-6 Hafta İçinde',
  'Esnek / Görüşülür',
] as const;

export const COMPANY_TYPE_LABEL_MAP: Record<CompanyType, string> = {
  fason_atolye: 'Fason Atölye',
  toptanci: 'Toptancı',
  kumas_tedarikci: 'Kumaş Tedarikçi',
  baski_nakis: 'Baskı & Nakış',
};

export const REQUEST_TYPE_LABEL_MAP: Record<RequestType, string> = {
  fason_uretim: 'Fason Üretim',
  hazir_toptan: 'Hazır Toptan',
  kumas_tedarik: 'Kumaş Tedarik',
};

export const MERTER_DEFAULT_COORDS = {
  lat: 41.0082,
  lng: 28.8852,
} as const;
