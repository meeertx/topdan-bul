import { z } from 'zod';
import { formatTurkishPhoneTo90 } from '@/lib/utils';

const turkishPhoneValidation = z
  .string()
  .min(10, 'Geçerli bir telefon numarası girin (ör: 0532 123 45 67).')
  .transform((val) => formatTurkishPhoneTo90(val))
  .refine((val) => /^90[23458]\d{9}$/.test(val), {
    message: 'Geçerli bir Türkiye telefon veya WhatsApp numarası girin.',
  });

const optionalPhoneValidation = z
  .string()
  .optional()
  .nullable()
  .transform((val) => {
    if (!val || val.trim().length === 0) return null;
    return formatTurkishPhoneTo90(val);
  })
  .refine((val) => val === null || /^90[23458]\d{9}$/.test(val), {
    message: 'Geçerli bir Türkiye telefon numarası girin.',
  });

const optionalPositiveNumber = (maxVal: number, minVal = 1, minMsg?: string) =>
  z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return null;
      const num = Number(val);
      return Number.isNaN(num) ? null : num;
    },
    z
      .number({ invalid_type_error: 'Geçerli bir sayı girin.' })
      .min(minVal, minMsg ?? `Değer en az ${minVal} olmalıdır.`)
      .max(maxVal)
      .nullable()
      .optional()
  );

const optionalIntNumber = (maxVal: number, minVal = 0) =>
  z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return null;
      const num = Number(val);
      return Number.isNaN(num) ? null : num;
    },
    z
      .number({ invalid_type_error: 'Geçerli bir tam sayı girin.' })
      .int('Tam sayı olmalıdır.')
      .min(minVal)
      .max(maxVal)
      .nullable()
      .optional()
  );

const optionalCoord = (minVal: number, maxVal: number) =>
  z.preprocess(
    (val) => {
      if (val === '' || val === null || val === undefined) return null;
      const num = Number(val);
      return Number.isNaN(num) ? null : num;
    },
    z.number().min(minVal).max(maxVal).nullable().optional()
  );

// ============================================================================
// 1. Kimlik Doğrulama & Profil Şemaları
// ============================================================================
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Geçerli bir e-posta adresi girin.'),
  password: z
    .string()
    .min(6, 'Şifre en az 6 karakter olmalıdır.'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Ad Soyad en az 2 karakter olmalıdır.')
    .max(80, 'Ad Soyad en fazla 80 karakter olabilir.'),
  email: z
    .string()
    .trim()
    .email('Geçerli bir e-posta adresi girin.'),
  password: z
    .string()
    .min(6, 'Şifre en az 6 karakter olmalıdır.')
    .max(72, 'Şifre en fazla 72 karakter olabilir.'),
  phone: optionalPhoneValidation,
  company_name: z
    .string()
    .trim()
    .max(120, 'Marka / Firma adı en fazla 120 karakter olabilir.')
    .optional()
    .nullable(),
  role: z.enum(['buyer', 'supplier'], {
    errorMap: () => ({ message: 'Lütfen hesap türünüzü seçin (Alıcı veya Üretici).' }),
  }),
  accept_terms: z.literal(true, {
    errorMap: () => ({
      message: 'Devam etmek için KVKK Aydınlatma Metni ve Kullanım Koşulları’nı onaylamalısınız.',
    }),
  }),
  marketing_consent: z.boolean().default(false),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .trim()
    .email('Geçerli bir e-posta adresi girin.'),
});

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;

export const updatePasswordSchema = z
  .object({
    password: z
      .string()
      .min(6, 'Yeni şifre en az 6 karakter olmalıdır.')
      .max(72, 'Şifre en fazla 72 karakter olabilir.'),
    confirm_password: z.string().min(6, 'Şifre tekrarı zorunludur.'),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: 'Şifreler birbiriyle eşleşmiyor.',
    path: ['confirm_password'],
  });

export type UpdatePasswordInput = z.infer<typeof updatePasswordSchema>;

export const profileUpdateSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Ad Soyad en az 2 karakter olmalıdır.')
    .max(80),
  phone: optionalPhoneValidation,
  company_name: z
    .string()
    .trim()
    .max(120)
    .optional()
    .nullable(),
});

export type ProfileUpdateInput = z.infer<typeof profileUpdateSchema>;

// ============================================================================
// 2. Firma Profili & Uzmanlık Şeması
// ============================================================================
export const companySpecialtyInputSchema = z.object({
  main_category: z.string().trim().min(2, 'Ana kategori seçin.'),
  sub_tags: z.array(z.string().trim().min(1)).default([]),
  fabric_types: z.array(z.string().trim().min(1)).default([]),
});

export const companyFormSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Firma adı en az 2 karakter olmalıdır.')
    .max(120, 'Firma adı en fazla 120 karakter olabilir.'),
  company_type: z.enum(
    ['fason_atolye', 'toptanci', 'kumas_tedarikci', 'baski_nakis'],
    {
      errorMap: () => ({ message: 'Geçerli bir firma tipi seçin.' }),
    }
  ),
  description: z
    .string()
    .trim()
    .min(20, 'Firma açıklaması en az 20 karakter olmalıdır.')
    .max(2000, 'Firma açıklaması en fazla 2000 karakter olabilir.'),
  min_order_qty: z.coerce
    .number({ invalid_type_error: 'Minimum sipariş adedi sayı olmalıdır.' })
    .int('Tam sayı olmalıdır.')
    .min(1, 'Minimum sipariş adedi en az 1 olmalıdır.')
    .max(1000000),
  monthly_capacity: optionalIntNumber(10000000, 0),
  lead_time_days: z.coerce
    .number({ invalid_type_error: 'Termin süresi gün olarak girilmelidir.' })
    .int()
    .min(1, 'Termin süresi en az 1 gün olmalıdır.')
    .max(365),
  district: z.string().trim().min(2, 'Semt seçimi zorunludur.'),
  neighborhood: z.string().trim().max(100).optional().nullable(),
  full_address: z.string().trim().max(300).optional().nullable(),
  latitude: optionalCoord(35, 43),
  longitude: optionalCoord(25, 45),
  whatsapp_number: turkishPhoneValidation,
  phone_number: optionalPhoneValidation,
  instagram_handle: z.string().trim().max(80).optional().nullable(),
  cover_image_url: z.string().url('Geçerli bir kapak görseli URL girin.').optional().nullable().or(z.literal('')),
  gallery_urls: z.array(z.string().url()).max(12, 'En fazla 12 galeri görseli eklenebilir.').default([]),
  specialties: z
    .array(companySpecialtyInputSchema)
    .min(1, 'En az bir uzmanlık kategorisi eklemelisiniz.'),
});

export type CompanyFormInput = z.infer<typeof companyFormSchema>;

// ============================================================================
// 3. Üretim / Tedarik Talebi (RFQ) Şeması
// ============================================================================
export const createRfqSchema = z.object({
  title: z
    .string()
    .trim()
    .min(10, 'Talep başlığı en az 10 karakter olmalıdır.')
    .max(160, 'Talep başlığı en fazla 160 karakter olabilir.'),
  request_type: z.enum(['fason_uretim', 'hazir_toptan', 'kumas_tedarik'], {
    errorMap: () => ({ message: 'Talep tipini seçin.' }),
  }),
  main_category: z.string().trim().min(2, 'Ana kategori seçimi zorunludur.'),
  quantity: z.coerce
    .number({ invalid_type_error: 'Adet/Miktar sayısal olmalıdır.' })
    .int('Tam sayı olmalıdır.')
    .min(10, 'Minimum talep miktarı en az 10 olmalıdır.')
    .max(1000000),
  target_unit_price: optionalPositiveNumber(
    100000,
    1,
    'Hedef birim fiyat 0’dan büyük olmalıdır.'
  ),
  deadline_text: z.string().trim().min(2, 'Termin beklentisi seçin.').max(80),
  fabric_specs: z
    .string()
    .trim()
    .min(5, 'Kumaş / teknik detay bilgisi en az 5 karakter olmalıdır.')
    .max(500),
  description: z
    .string()
    .trim()
    .min(25, 'Talep açıklaması üreticilerin doğru teklif verebilmesi için en az 25 karakter olmalıdır.')
    .max(3000),
  reference_images: z
    .array(z.string().url())
    .max(6, 'En fazla 6 referans görsel yüklenebilir.')
    .default([]),
});

export type CreateRfqInput = z.infer<typeof createRfqSchema>;

// ============================================================================
// 4. Teklif (Offer) Gönderme Şeması
// ============================================================================
export const submitOfferSchema = z.object({
  request_id: z.string().uuid('Geçersiz talep kimliği.'),
  company_id: z.string().uuid('Geçerli bir firma seçmelisiniz.'),
  estimated_unit_price: z.coerce
    .number({ invalid_type_error: 'Tahmini birim fiyat sayısal olmalıdır.' })
    .positive('Birim fiyat 0’dan büyük olmalıdır.')
    .max(1000000),
  estimated_days: z.coerce
    .number({ invalid_type_error: 'Tahmini teslim süresi gün olarak girilmelidir.' })
    .int()
    .min(1, 'Teslim süresi en az 1 gün olmalıdır.')
    .max(365),
  message: z
    .string()
    .trim()
    .min(15, 'Teklif notunuz en az 15 karakter olmalıdır (kumaş/kalıp/numune detayları ekleyin).')
    .max(2000),
});

export type SubmitOfferInput = z.infer<typeof submitOfferSchema>;

// ============================================================================
// 5. Sahada Hızlı Admin Firma Ekleme Şeması (60 Saniye Mobil Formu)
// ============================================================================
export const quickAdminCompanySchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Firma adı zorunludur.')
    .max(120),
  company_type: z.enum([
    'fason_atolye',
    'toptanci',
    'kumas_tedarikci',
    'baski_nakis',
  ]),
  whatsapp_number: turkishPhoneValidation,
  phone_number: optionalPhoneValidation,
  district: z.string().trim().min(2, 'Semt zorunludur.'),
  neighborhood: z.string().trim().max(100).optional().nullable(),
  full_address: z.string().trim().max(300).optional().nullable(),
  min_order_qty: z.coerce.number().int().min(1).default(50),
  lead_time_days: z.coerce.number().int().min(1).default(14),
  monthly_capacity: optionalIntNumber(10000000, 0),
  main_category: z.string().trim().min(2, 'Ana kategori seçin.'),
  sub_tags: z.array(z.string().trim().min(1)).default([]),
  fabric_types: z.array(z.string().trim().min(1)).default([]),
  description: z.string().trim().max(1500).optional().nullable(),
  instagram_handle: z.string().trim().max(80).optional().nullable(),
  cover_image_url: z.string().url().optional().nullable().or(z.literal('')),
  gallery_urls: z.array(z.string().url()).max(8).default([]),
  is_verified: z.boolean().default(true),
  is_featured: z.boolean().default(false),
  latitude: optionalCoord(35, 43),
  longitude: optionalCoord(25, 45),
});

export type QuickAdminCompanyInput = z.infer<typeof quickAdminCompanySchema>;

// ============================================================================
// 6. Etkileşim (Lead Tracking) Şeması
// ============================================================================
export const trackInteractionSchema = z.object({
  company_id: z.string().uuid('Geçersiz firma kimliği.'),
  interaction_type: z.enum(['whatsapp_click', 'phone_click', 'offer_sent']),
  request_id: z.string().uuid().optional().nullable(),
});

export type TrackInteractionInput = z.infer<typeof trackInteractionSchema>;
