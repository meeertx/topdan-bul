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
  slug: string;
  lat: number;
  lng: number;
  highlight: string;
  seoTitle: string;
  seoDescription: string;
  seoGuide: string;
}

export const ISTANBUL_DISTRICTS: readonly DistrictOption[] = [
  {
    name: 'Merter',
    slug: 'merter',
    lat: 41.0082,
    lng: 28.8852,
    highlight: 'Fason, Streetwear & Toptan Merkezi',
    seoTitle: 'Merter Fason Atölyeleri, Toptancılar ve Tekstil Üreticileri',
    seoDescription:
      'İstanbul Merter fason dikim atölyeleri, düşük adetli streetwear üreticileri, hazır giyim toptancıları ve baskı/nakış atölyeleriyle komisyonsuz doğrudan WhatsApp bağlantısı kurun.',
    seoGuide:
      'Merter, İstanbul’un ve Türkiye’nin hazır giyim toptan ve fason üretim kalbidir. Özellikle Mehmet Nesih Özmen ve Abdurrahman Nafiz Gürman mahallelerinde oversize t-shirt, 3 iplik hoodie, eşofman takımı ve hazır seri koleksiyon üreten atölyeler yoğunlaşır. TopdanBul üzerinden minimum sipariş adedine (MOQ) ve termin süresine göre filtreleyip Merter tedarikçilerine doğrudan ulaşabilirsiniz.',
  },
  {
    name: 'Güngören',
    slug: 'gungoren',
    lat: 41.0168,
    lng: 28.8795,
    highlight: 'Büyük Ölçekli Dikim & Denim Atölyeleri',
    seoTitle: 'Güngören Fason Dikim Atölyeleri ve Denim Üreticileri',
    seoDescription:
      'Güngören tekstil fason dikimhaneleri, baggy jean ve dokuma pantolon üreticileri, spor giyim atölyeleri ve yüksek kapasiteli konfeksiyon tesislerini keşfedin.',
    seoGuide:
      'Merter’e komşu konumda bulunan Güngören, hem orta ve büyük ölçekli fason dikimhaneleri hem de denim, kargo pantolon ve spor giyim (activewear) atölyeleriyle öne çıkar. Kalıp, kesim, yıkama ve ütü-paket süreçlerini tek çatı altında yürüten Güngören üreticilerini karşılaştırıp doğrudan teklif isteyebilirsiniz.',
  },
  {
    name: 'Zeytinburnu',
    slug: 'zeytinburnu',
    lat: 40.9945,
    lng: 28.9025,
    highlight: 'Kumaşçılar Çarşısı & Deri Tedarik',
    seoTitle: 'Zeytinburnu Kumaş Tedarikçileri, Örme & Dokuma Kumaş Depoları',
    seoDescription:
      'Zeytinburnu Kumaşçılar Çarşısı’ndaki 24/1 penye süprem, 3 iplik şardonlu, ribana, keten ve poplin stok kumaş tedarikçilerine doğrudan WhatsApp ile ulaşın.',
    seoGuide:
      'Zeytinburnu, İstanbul tekstil tedarik zincirinin ana hammadde merkezidir. Telsiz ve Gökalp mahallelerinde yoğunlaşan kumaş depolarında 20/1–30/1 penye süprem, 3 iplik şardonlu/diagona, doğal keten, poplin ve uyumlu ribana çeşitlerini top bazlı veya düşük metrajla tedarik edebilirsiniz.',
  },
  {
    name: 'Laleli',
    slug: 'laleli',
    lat: 41.0094,
    lng: 28.9562,
    highlight: 'İhracat Toptan & Dış Giyim',
    seoTitle: 'Laleli Toptan Giyim, Dış Giyim ve İhracat Tedarikçileri',
    seoDescription:
      'İstanbul Laleli toptan giyim mağazaları, kaşe kaban, mont, trençkot ve ihracat odaklı seri hazır giyim tedarikçileriyle komisyonsuz bağlantı kurun.',
    seoGuide:
      'Laleli, Avrupa, BDT ve Orta Doğu pazarlarına yönelik ihracat toptan giyim ticaretinin başlıca merkezidir. Özellikle dış giyim, kaban, mont ve özel marka etiketli (private label) seri kadın/erkek koleksiyonlarda hızlı stok teslimatı yapan toptancıları TopdanBul rehberinde bulabilirsiniz.',
  },
  {
    name: 'Osmanbey',
    slug: 'osmanbey',
    lat: 41.0532,
    lng: 28.9881,
    highlight: 'Kadın Giyim, Abiye & Butik Koleksiyon',
    seoTitle: 'Osmanbey Toptan Kadın Giyim, Abiye ve Butik Tedarikçileri',
    seoDescription:
      'Osmanbey Rumeli Caddesi ve çevresindeki kadın giyim toptancıları, blazer ceket, keten takım, abiye ve butik kapsül koleksiyon üreticilerini inceleyin.',
    seoGuide:
      'Şişli Osmanbey, butik kadın giyim, takım elbise, blazer ceket, triko ve abiye koleksiyonlarında yüksek tasarım standardıyla tanınır. Düşük seri adetleriyle çalışan Osmanbey toptancılarına doğrudan ulaşarak sezonluk koleksiyonlarınızı oluşturabilirsiniz.',
  },
  {
    name: 'Bayrampaşa',
    slug: 'bayrampasa',
    lat: 41.0361,
    lng: 28.9114,
    highlight: 'Triko & Örme Üretim Atölyeleri',
    seoTitle: 'Bayrampaşa Triko ve Örme Tekstil Üretim Atölyeleri',
    seoDescription:
      'İstanbul Bayrampaşa triko kazak, hırka, örme giyim ve fason üretim atölyeleriyle doğrudan fiyat ve termin teklifi alın.',
    seoGuide:
      'Bayrampaşa, triko makineleri ve örme giyim üretiminde uzmanlaşmış atölyelerin yoğunlaştığı önemli bir İstanbul tekstil merkezidir. Kışlık ve mevsimlik triko koleksiyonları için fason üretim talebi açarak Bayrampaşa atölyelerinden teklif toplayabilirsiniz.',
  },
  {
    name: 'Yenibosna',
    slug: 'yenibosna',
    lat: 40.9953,
    lng: 28.8286,
    highlight: 'İhracat Fabrikaları & Baskı Parkurları',
    seoTitle: 'Yenibosna Tekstil Fabrikaları, Fason Üretim ve Baskı Merkezleri',
    seoDescription:
      'Yenibosna ihracat odaklı konfeksiyon fabrikaları, emprime baskı, nakış ve yüksek kapasiteli fason üretim partnerlerini keşfedin.',
    seoGuide:
      'Yenibosna, büyük ölçekli ihracat konfeksiyon tesisleri, dijital/emprime baskı merkezleri ve yıkama tesisleriyle yüksek adetli üretim ihtiyacı olan markalar için stratejik bir merkezdir.',
  },
  {
    name: 'Bağcılar',
    slug: 'bagcilar',
    lat: 41.0392,
    lng: 28.8567,
    highlight: 'Yüksek Kapasiteli Fason & Kesimhaneler',
    seoTitle: 'Bağcılar Fason Dikim Atölyeleri ve Konfeksiyon Kesimhaneleri',
    seoDescription:
      'İstanbul Bağcılar fason dikim atölyeleri, yüksek kapasiteli kesimhaneler ve toptan hazır giyim üreticileriyle doğrudan iletişim kurun.',
    seoGuide:
      'Bağcılar, özellikle yüksek adetli penye, dokuma ve iş kıyafeti üretiminde hızlı teslimat sağlayan fason atölye ve kesimhaneleriyle İstanbul tekstil üretiminin önemli bir ayağını oluşturur.',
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
