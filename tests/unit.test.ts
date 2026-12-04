import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  buildWhatsAppUrl,
  formatNumber,
  formatPhoneDisplay,
  formatTRY,
  formatTurkishPhoneTo90,
  generateTurkishSlug,
  getDistrictDefaultCoords,
  sanitizeInstagramHandle,
} from '@/lib/utils';
import {
  companyFormSchema,
  createRfqSchema,
  forgotPasswordSchema,
  loginSchema,
  profileUpdateSchema,
  quickAdminCompanySchema,
  registerSchema,
  submitOfferSchema,
  trackInteractionSchema,
  updatePasswordSchema,
} from '@/lib/validations';
import {
  checkDistributedRateLimit,
  checkRateLimit,
  clearRateLimitStore,
  isDistributedRateLimitEnabled,
} from '@/lib/rate-limit';
import { WelcomeEmail } from '@/emails/WelcomeEmail';
import { NewRfqNotificationEmail } from '@/emails/NewRfqNotificationEmail';
import { NewOfferReceivedEmail } from '@/emails/NewOfferReceivedEmail';
import { OfferAcceptedEmail } from '@/emails/OfferAcceptedEmail';

interface TestCase {
  name: string;
  fn: () => void | Promise<void>;
}

const tests: TestCase[] = [];

function test(name: string, fn: () => void | Promise<void>) {
  tests.push({ name, fn });
}

test('generateTurkishSlug: Türkçe karakterler ve ek dönüşümü', () => {
  assert.equal(
    generateTurkishSlug('Özdemir Şık İğne Çiçek Üretim — Güngören'),
    'ozdemir-sik-igne-cicek-uretim-gungoren'
  );
  assert.equal(generateTurkishSlug('   '), 'firma');
  assert.equal(generateTurkishSlug('Karahan Tekstil', 'merter'), 'karahan-tekstil-merter');
});

test('formatTurkishPhoneTo90: tüm Türkiye telefon formatları', () => {
  assert.equal(formatTurkishPhoneTo90('0532 123 45 67'), '905321234567');
  assert.equal(formatTurkishPhoneTo90('+90 (532) 123-45-67'), '905321234567');
  assert.equal(formatTurkishPhoneTo90('00905321234567'), '905321234567');
  assert.equal(formatTurkishPhoneTo90('5321234567'), '905321234567');
  assert.equal(formatTurkishPhoneTo90('0212 555 44 33'), '902125554433');
});

test('formatPhoneDisplay & buildWhatsAppUrl', () => {
  assert.equal(formatPhoneDisplay('905321234567'), '+90 (532) 123 45 67');
  const wa = buildWhatsAppUrl({ phone: '05321234567', companyName: 'Karahan Tekstil' });
  assert.ok(wa.startsWith('https://wa.me/905321234567?text='));
  assert.ok(wa.includes(encodeURIComponent('Karahan Tekstil')));
});

test('formatTRY, formatNumber & sanitizeInstagramHandle', () => {
  assert.equal(formatTRY(null), 'Görüşülür');
  assert.ok(formatTRY(250).includes('250'));
  assert.equal(formatNumber(12500), '12.500');
  assert.equal(sanitizeInstagramHandle('https://instagram.com/@karahantekstil/'), 'karahantekstil');
  assert.equal(sanitizeInstagramHandle('  '), null);
});

test('getDistrictDefaultCoords: Türkçe büyük harf ve bilinmeyen ilçe', () => {
  const gungoren = getDistrictDefaultCoords('GÜNGÖREN');
  assert.ok(gungoren.lat > 40.9 && gungoren.lng > 28.8);
  const fallback = getDistrictDefaultCoords('BilinmeyenSemt');
  assert.equal(fallback.lat, 41.0082);
});

test('loginSchema & forgotPasswordSchema & updatePasswordSchema', () => {
  assert.equal(loginSchema.safeParse({ email: 'a@b.com', password: '123456' }).success, true);
  assert.equal(loginSchema.safeParse({ email: 'bad', password: '123' }).success, false);
  assert.equal(forgotPasswordSchema.safeParse({ email: 'user@marka.com' }).success, true);
  assert.equal(
    updatePasswordSchema.safeParse({ password: 'secret1', confirm_password: 'secret1' }).success,
    true
  );
  assert.equal(
    updatePasswordSchema.safeParse({ password: 'secret1', confirm_password: 'secret2' }).success,
    false
  );
});

test('registerSchema: KVKK onayı zorunluluğu ve admin rol reddi', () => {
  const withoutTerms = registerSchema.safeParse({
    full_name: 'Kerem Yıldız',
    email: 'kerem@marka.com',
    password: 'password123',
    phone: '0532 123 45 67',
    role: 'buyer',
    accept_terms: false,
  });
  assert.equal(withoutTerms.success, false);

  const adminAttempt = registerSchema.safeParse({
    full_name: 'Hacker',
    email: 'hack@marka.com',
    password: 'password123',
    role: 'admin',
    accept_terms: true,
  });
  assert.equal(adminAttempt.success, false);

  const valid = registerSchema.safeParse({
    full_name: 'Kerem Yıldız',
    email: 'kerem@marka.com',
    password: 'password123',
    phone: '0532 123 45 67',
    role: 'buyer',
    accept_terms: true,
  });
  assert.equal(valid.success, true);
  if (valid.success) {
    assert.equal(valid.data.marketing_consent, false);
  }
});

test('profileUpdateSchema & trackInteractionSchema', () => {
  assert.equal(
    profileUpdateSchema.safeParse({ full_name: 'Hakan Karahan', phone: '', company_name: '' }).success,
    true
  );
  assert.equal(
    trackInteractionSchema.safeParse({
      company_id: '22222222-2222-4222-8222-222222222201',
      interaction_type: 'whatsapp_click',
    }).success,
    true
  );
});

test('createRfqSchema: opsiyonel hedef fiyat boş bırakılabilmeli', () => {
  const res = createRfqSchema.safeParse({
    title: '500 Adet 3 İplik Şardonlu Oversize Hoodie',
    request_type: 'fason_uretim',
    main_category: 'Kadın Giyim',
    quantity: 500,
    target_unit_price: '',
    deadline_text: '15-20 Gün İçinde',
    fabric_specs: '420 gr 3 iplik şardonlu %100 pamuk',
    description: 'S-M-L-XL beden dağılımlı 500 adet fason hoodie üretimi yapılacaktır.',
    reference_images: [],
  });
  assert.equal(res.success, true);
  if (res.success) {
    assert.equal(res.data.target_unit_price, null);
  }
});

test('companyFormSchema & quickAdminCompanySchema & submitOfferSchema', () => {
  const comp = companyFormSchema.safeParse({
    name: 'Karahan Penye Atölyesi',
    company_type: 'fason_atolye',
    description: 'Merter bölgesinde 18 yıllık deneyimli penye ve hoodie üretim atölyesi.',
    min_order_qty: 100,
    monthly_capacity: '',
    lead_time_days: 14,
    district: 'Merter',
    whatsapp_number: '0532 210 44 01',
    specialties: [{ main_category: 'Erkek Giyim', sub_tags: ['Hoodie'], fabric_types: ['3 İplik Şardonlu'] }],
  });
  assert.equal(comp.success, true);

  const quick = quickAdminCompanySchema.safeParse({
    name: 'Özdemir Kumaş',
    company_type: 'kumas_tedarikci',
    whatsapp_number: '0532 555 44 33',
    district: 'Zeytinburnu',
    main_category: 'Kumaş & Tekstil Hammaddesi',
  });
  assert.equal(quick.success, true);

  const offer = submitOfferSchema.safeParse({
    request_id: '33333333-3333-4333-8333-333333333301',
    company_id: '22222222-2222-4222-8222-222222222201',
    estimated_unit_price: 285,
    estimated_days: 12,
    message: '420 gr 3 iplik şardonlu kumaş stokta mevcuttur, 3 günde numune çıkarabiliriz.',
  });
  assert.equal(offer.success, true);
});

test('checkRateLimit: pencere limiti ve engelleme', () => {
  clearRateLimitStore();
  const r1 = checkRateLimit({ key: 'test:key', limit: 2, windowMs: 60_000 });
  const r2 = checkRateLimit({ key: 'test:key', limit: 2, windowMs: 60_000 });
  const r3 = checkRateLimit({ key: 'test:key', limit: 2, windowMs: 60_000 });
  assert.equal(r1.allowed, true);
  assert.equal(r2.allowed, true);
  assert.equal(r3.allowed, false);
  assert.equal(r3.remaining, 0);
  clearRateLimitStore();
});

test('checkDistributedRateLimit: Upstash yokken bellek içi fallback çalışmalı', async () => {
  clearRateLimitStore();
  assert.equal(isDistributedRateLimitEnabled(), false);
  const d1 = await checkDistributedRateLimit({
    key: 'test:dist',
    limit: 2,
    windowMs: 60_000,
  });
  const d2 = await checkDistributedRateLimit({
    key: 'test:dist',
    limit: 2,
    windowMs: 60_000,
  });
  const d3 = await checkDistributedRateLimit({
    key: 'test:dist',
    limit: 2,
    windowMs: 60_000,
  });
  assert.equal(d1.allowed, true);
  assert.equal(d2.allowed, true);
  assert.equal(d3.allowed, false);
  clearRateLimitStore();
});

test('E-posta şablonları: 4 şablonun tamamı hatasız HTML üretmeli', () => {
  const html1 = renderToStaticMarkup(
    React.createElement(WelcomeEmail, {
      fullName: 'Kerem Yıldız',
      role: 'buyer',
      appUrl: 'https://topdanbul.com',
    })
  );
  assert.ok(html1.includes('Kerem Yıldız'));

  const html2 = renderToStaticMarkup(
    React.createElement(NewRfqNotificationEmail, {
      supplierName: 'Hakan Karahan',
      companyName: 'Karahan Tekstil',
      requestId: '33333333-3333-4333-8333-333333333301',
      title: '500 Adet Oversize Hoodie',
      requestType: 'fason_uretim',
      mainCategory: 'Erkek Giyim',
      quantity: 500,
      targetUnitPrice: 280,
      deadlineText: '15 Gün',
      fabricSpecs: '3 İplik Şardonlu',
      appUrl: 'https://topdanbul.com',
    })
  );
  assert.ok(html2.includes('500 Adet Oversize Hoodie'));

  const html3 = renderToStaticMarkup(
    React.createElement(NewOfferReceivedEmail, {
      buyerName: 'Kerem Yıldız',
      requestTitle: '500 Adet Oversize Hoodie',
      companyName: 'Karahan Tekstil',
      companyDistrict: 'Merter',
      companyVerified: true,
      companyWhatsapp: '905322104401',
      estimatedUnitPrice: 275,
      estimatedDays: 12,
      message: 'Numune 3 günde hazır.',
      appUrl: 'https://topdanbul.com',
    })
  );
  assert.ok(html3.includes('Karahan Tekstil'));

  const html4 = renderToStaticMarkup(
    React.createElement(OfferAcceptedEmail, {
      supplierName: 'Hakan Karahan',
      companyName: 'Karahan Tekstil',
      requestTitle: '500 Adet Oversize Hoodie',
      quantity: 500,
      buyerName: 'Kerem Yıldız',
      buyerCompanyName: 'Nordic Streetwear',
      buyerPhone: '905321002030',
      estimatedUnitPrice: 275,
      estimatedDays: 12,
      appUrl: 'https://topdanbul.com',
    })
  );
  assert.ok(html4.includes('Teklifiniz Kabul Edildi'));
  assert.ok(html4.includes('Nordic Streetwear'));
});

async function runAllTests() {
  let passed = 0;
  let failed = 0;

  for (const tc of tests) {
    try {
      await tc.fn();
      passed += 1;
      console.log(`  PASS  ${tc.name}`);
    } catch (err) {
      failed += 1;
      console.error(`  FAIL  ${tc.name}`);
      console.error(err);
    }
  }

  console.log(`\nTopdanBul Unit Tests: ${passed} passed, ${failed} failed.`);
  if (failed > 0) {
    process.exit(1);
  }
}

void runAllTests();
