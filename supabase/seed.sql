-- ==============================================================================
-- TopdanBul — Gerçekçi Merter & İstanbul Tekstil Ekosistemi Örnek Verileri
-- 10 Tekstil Firması (Fason Atölye, Toptancı, Kumaş Tedarikçi, Baskı/Nakış)
-- ve 5 Gerçekçi Üretim/Tedarik Talebi (RFQ)
-- ==============================================================================

DO $$
DECLARE
  v_demo_buyer_id uuid := '11111111-1111-4111-8111-111111111111';
  v_demo_supplier_id uuid := '11111111-1111-4111-8111-111111111112';
  v_demo_admin_id uuid := '11111111-1111-4111-8111-111111111113';
  v_c1 uuid := '22222222-2222-4222-8222-222222222201';
  v_c2 uuid := '22222222-2222-4222-8222-222222222202';
  v_c3 uuid := '22222222-2222-4222-8222-222222222203';
  v_c4 uuid := '22222222-2222-4222-8222-222222222204';
  v_c5 uuid := '22222222-2222-4222-8222-222222222205';
  v_c6 uuid := '22222222-2222-4222-8222-222222222206';
  v_c7 uuid := '22222222-2222-4222-8222-222222222207';
  v_c8 uuid := '22222222-2222-4222-8222-222222222208';
  v_c9 uuid := '22222222-2222-4222-8222-222222222209';
  v_c10 uuid := '22222222-2222-4222-8222-222222222210';
BEGIN
  -- --------------------------------------------------------------------------
  -- 1. Hazır Demo Hesapları (Müşteri, Üretici ve Admin — Şifre: TopdanBul2026!)
  -- --------------------------------------------------------------------------
  INSERT INTO auth.users (
    id,
    instance_id,
    aud,
    role,
    email,
    encrypted_password,
    email_confirmed_at,
    confirmation_token,
    recovery_token,
    email_change_token_new,
    email_change,
    raw_app_meta_data,
    raw_user_meta_data,
    created_at,
    updated_at
  )
  VALUES
    (
      v_demo_buyer_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'marka.demo@topdanbul.com',
      crypt('TopdanBul2026!', gen_salt('bf')),
      now(),
      '', '', '', '',
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Kerem Yıldız","company_name":"Nordic Streetwear Studio","phone":"905321002030","role":"buyer"}'::jsonb,
      now(),
      now()
    ),
    (
      v_demo_supplier_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'uretici.demo@topdanbul.com',
      crypt('TopdanBul2026!', gen_salt('bf')),
      now(),
      '', '', '', '',
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"Hakan Karahan","company_name":"Karahan Penye & Streetwear Fason Atölyesi","phone":"905322104401","role":"supplier"}'::jsonb,
      now(),
      now()
    ),
    (
      v_demo_admin_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      'admin@topdanbul.com',
      crypt('TopdanBul2026!', gen_salt('bf')),
      now(),
      '', '', '', '',
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"full_name":"TopdanBul Yönetici","company_name":"TopdanBul","phone":"905320001122","role":"buyer"}'::jsonb,
      now(),
      now()
    )
  ON CONFLICT (id) DO NOTHING;

  -- Güncel Supabase Auth (GoTrue v2) uyumluluğu için auth.identities kayıtları
  INSERT INTO auth.identities (
    id,
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  )
  VALUES
    (
      v_demo_buyer_id,
      v_demo_buyer_id,
      v_demo_buyer_id::text,
      jsonb_build_object('sub', v_demo_buyer_id::text, 'email', 'marka.demo@topdanbul.com', 'email_verified', true),
      'email',
      now(),
      now(),
      now()
    ),
    (
      v_demo_supplier_id,
      v_demo_supplier_id,
      v_demo_supplier_id::text,
      jsonb_build_object('sub', v_demo_supplier_id::text, 'email', 'uretici.demo@topdanbul.com', 'email_verified', true),
      'email',
      now(),
      now(),
      now()
    ),
    (
      v_demo_admin_id,
      v_demo_admin_id,
      v_demo_admin_id::text,
      jsonb_build_object('sub', v_demo_admin_id::text, 'email', 'admin@topdanbul.com', 'email_verified', true),
      'email',
      now(),
      now(),
      now()
    )
  ON CONFLICT (provider_id, provider) DO NOTHING;

  INSERT INTO public.profiles (id, full_name, email, phone, company_name, role)
  VALUES
    (
      v_demo_buyer_id,
      'Kerem Yıldız',
      'marka.demo@topdanbul.com',
      '905321002030',
      'Nordic Streetwear Studio',
      'buyer'
    ),
    (
      v_demo_supplier_id,
      'Hakan Karahan',
      'uretici.demo@topdanbul.com',
      '905322104401',
      'Karahan Penye & Streetwear Fason Atölyesi',
      'supplier'
    ),
    (
      v_demo_admin_id,
      'TopdanBul Yönetici',
      'admin@topdanbul.com',
      '905320001122',
      'TopdanBul',
      'admin'
    )
  ON CONFLICT (id) DO UPDATE SET
    role = EXCLUDED.role,
    full_name = EXCLUDED.full_name,
    company_name = EXCLUDED.company_name;

  -- --------------------------------------------------------------------------
  -- 2. İstanbul Tekstil Ekosisteminden 10 Gerçekçi Firma
  -- --------------------------------------------------------------------------
  INSERT INTO public.companies (
    id, owner_id, slug, name, company_type, description,
    min_order_qty, monthly_capacity, lead_time_days,
    district, neighborhood, full_address, latitude, longitude,
    whatsapp_number, phone_number, instagram_handle,
    is_verified, is_featured, view_count, cover_image_url, gallery_urls
  )
  VALUES
    (
      v_c1, v_demo_supplier_id, 'karahan-penye-fason-atolyesi',
      'Karahan Penye & Streetwear Fason Atölyesi',
      'fason_atolye',
      'Merter Mehmet Nesih Özmen Mahallesi''nde 28 makineli parkurumuzla yeni kurulan streetwear markalarına yüksek gramajlı oversize t-shirt, 3 iplik şardonlu hoodie ve eşofman takımı fason üretimi yapıyoruz. Kalıp, numune ve yıkama desteği mevcuttur.',
      50, 12000, 12,
      'Merter', 'Mehmet Nesih Özmen Mah.', 'Nadide Sok. No:14 Kat:3, Merter / Güngören, İstanbul',
      41.0086, 28.8842,
      '905322104401', '902126374401', 'karahanpenye.merter',
      true, true, 342,
      'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1200&q=80',
      ARRAY[
        'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&w=1000&q=80'
      ]
    ),
    (
      v_c2, NULL, 'atlas-denim-uretim-merkezi',
      'Atlas Denim & Dokuma Üretim Merkezi',
      'fason_atolye',
      'Güngören merkezde selvedge, baggy jean, kargo pantolon ve denim ceket üretiminde uzmanlaşmış tam teşekküllü fason dikim ve lazer yıkama çözümleri sunan ihracat odaklı atölye.',
      100, 18000, 18,
      'Güngören', 'Abdurrahman Nafiz Gürman Mah.', 'General Ali Rıza Gürcan Cad. No:29, Güngören, İstanbul',
      41.0154, 28.8815,
      '905334125502', '902125545502', 'atlasdenim.istanbul',
      true, true, 289,
      'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=1200&q=80',
      ARRAY[
        'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=1000&q=80'
      ]
    ),
    (
      v_c3, NULL, 'merter-moda-hazir-toptan',
      'Merter Moda Line Hazır Giyim Toptan',
      'toptanci',
      'Butik ve e-ticaret markaları için her hafta yenilenen seri kadın & unisex koleksiyonlar. Kendi markanızın etiketini dikme (private label) ve aynı gün kargo imkânı.',
      20, 35000, 3,
      'Merter', 'Mehmet Nesih Özmen Mah.', 'Kasım Sok. No:8/A, Merter, İstanbul',
      41.0072, 28.8869,
      '905356108803', '902126418803', 'mertermodaline',
      true, true, 518,
      'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=1200&q=80',
      ARRAY[
        'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1000&q=80',
        'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=80'
      ]
    ),
    (
      v_c4, NULL, 'zeytinburnu-ipek-kumas-deposu',
      'Kuzey Örme & Süprem Kumaş Tedarik',
      'kumas_tedarikci',
      'Zeytinburnu Kumaşçılar Çarşısı''nda stoktan top bazlı 24/1 - 30/1 penye süprem, 3 iplik şardonlu/şardonsuz diagona, ribana ve interlok kumaş tedariki. 45 hazır renk kartelası.',
      30, 60000, 2,
      'Zeytinburnu', 'Telsiz Mah.', '85. Sok. No:22, Zeytinburnu, İstanbul',
      40.9958, 28.9041,
      '905327709904', '902125829904', 'kuzeyormekumas',
      true, true, 412,
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=1200&q=80',
      ARRAY[
        'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&w=1000&q=80'
      ]
    ),
    (
      v_c5, NULL, 'nova-emprime-baski-nakis',
      'Nova Emprime, DTF & 3D Nakış Atölyesi',
      'baski_nakis',
      'Merter''de 6 kafalı Tajima nakış makineleri, puff (kabartma) emprime, aşındırma baskı ve yüksek yıkama dayanımlı DTF transfer baskı hizmeti. Numune 48 saatte teslim.',
      50, 40000, 5,
      'Merter', 'Abdurrahman Nafiz Gürman Mah.', 'Kınalıtepe Sok. No:11 Kat:2, Merter, İstanbul',
      41.0102, 28.8828,
      '905423301105', '902125051105', 'novaemprime.merter',
      true, false, 265,
      'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=1200&q=80',
      ARRAY[
        'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=1000&q=80'
      ]
    ),
    (
      v_c6, NULL, 'osmanbey-atelier-kadin-giyim',
      'Osmanbey Atelier Kadın Giyim & Abiye Toptan',
      'toptanci',
      'Osmanbey Rumeli Caddesi paralelinde keten takım, blazer ceket, triko elbise ve butik kapsül koleksiyonlar üreten seçkin toptancı. Avrupa ve Orta Doğu ihracat tecrübesi.',
      24, 15000, 4,
      'Osmanbey', 'Meşrutiyet Mah.', 'Şair Nigar Sok. No:45, Osmanbey / Şişli, İstanbul',
      41.0532, 28.9881,
      '905325502206', '902122332206', 'osmanbeyatelier.tr',
      true, true, 376,
      'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?auto=format&fit=crop&w=1200&q=80',
      ARRAY[
        'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1000&q=80'
      ]
    ),
    (
      v_c7, NULL, 'laleli-prestij-dis-giyim',
      'Laleli Prestij Dış Giyim & Kaban Toptan',
      'toptanci',
      'Kaşe kaban, şişme mont, trençkot ve deri detaylı dış giyim gruplarında seri toptan satış ve düşük adetli marka etiketi değişimi.',
      30, 10000, 5,
      'Laleli', 'Mesihpaşa Mah.', 'Ordu Cad. Laleli İş Merkezi No:18, Fatih, İstanbul',
      41.0094, 28.9562,
      '905368803307', '902125173307', 'laleliprestij',
      false, false, 194,
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80',
      ARRAY[]::text[]
    ),
    (
      v_c8, NULL, 'bosphorus-activewear-fason',
      'Bosphorus Activewear & Spor Giyim Atölyesi',
      'fason_atolye',
      'Flatlock (reçme) dikiş makineleriyle seamless tayt, spor sütyeni, dry-fit koşu tişörtü ve yoga koleksiyonları üreten butik spor giyim atölyesi.',
      80, 9000, 15,
      'Güngören', 'Sanayi Mah.', 'Sancaklı Sok. No:7 Kat:4, Güngören, İstanbul',
      41.0185, 28.8758,
      '905339904408', '902124614408', 'bosphorus.activewear',
      true, false, 231,
      'https://images.unsplash.com/photo-1518459031867-a89b944bffe4?auto=format&fit=crop&w=1200&q=80',
      ARRAY[
        'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=1000&q=80'
      ]
    ),
    (
      v_c9, NULL, 'anadolu-dokuma-keten-kumas',
      'Anadolu Dokuma Keten & Poplin Kumaş',
      'kumas_tedarikci',
      'Zeytinburnu''nda %100 doğal keten, viskon, pamuk poplin ve gabardin kumaş çeşitleri. Yeni kurulan markalar için 1 toptan başlayan kesimlik tedarik.',
      25, 45000, 2,
      'Zeytinburnu', 'Gökalp Mah.', '52. Sok. No:19, Zeytinburnu, İstanbul',
      40.9921, 28.9012,
      '905324405509', '902125465509', 'anadoludokumakumas',
      true, false, 187,
      'https://images.unsplash.com/photo-1528459801416-a9e53bbf4e17?auto=format&fit=crop&w=1200&q=80',
      ARRAY[]::text[]
    ),
    (
      v_c10, NULL, 'merter-etiket-nakis-aksesuar',
      'Merter Premium Etiket, Dokuma Arma & Nakış',
      'baski_nakis',
      'Saten/pamuk ense etiketi, yıkama talimatı, jakron deri etiket, kauçuk arma ve yüksek yoğunluklu nakış üretimi. Yeni markalar için paket başlangıç çözümleri.',
      100, 100000, 4,
      'Merter', 'Mehmet Nesih Özmen Mah.', 'Fatih Cad. No:31/B, Merter, İstanbul',
      41.0065, 28.8851,
      '905382206610', '902126376610', 'merterpremiumetiket',
      false, false, 152,
      'https://images.unsplash.com/photo-1558171813-4c088753af8f?auto=format&fit=crop&w=1200&q=80',
      ARRAY[]::text[]
    )
  ON CONFLICT (slug) DO NOTHING;

  UPDATE public.companies
  SET owner_id = v_demo_supplier_id
  WHERE id = v_c1 AND owner_id IS NULL;

  -- --------------------------------------------------------------------------
  -- 3. Firma Uzmanlık Alanları (company_specialties)
  -- --------------------------------------------------------------------------
  DELETE FROM public.company_specialties
  WHERE company_id IN (v_c1, v_c2, v_c3, v_c4, v_c5, v_c6, v_c7, v_c8, v_c9, v_c10);

  INSERT INTO public.company_specialties (company_id, main_category, sub_tags, fabric_types)
  VALUES
    (v_c1, 'Oversize & Streetwear', ARRAY['Oversize T-Shirt', 'Hoodie', 'Eşofman Takımı', 'Sweatshirt'], ARRAY['24/1 Penye Süprem', '3 İplik Şardonlu', '3 İplik Diagona']),
    (v_c1, 'T-Shirt & Penye', ARRAY['Boxy Fit T-Shirt', 'Polo Yaka', 'Heavyweight Tee'], ARRAY['20/1 Süprem', '24/1 Penye Süprem', 'İnterlok']),
    (v_c2, 'Denim & Kot', ARRAY['Baggy Jean', 'Straight Jean', 'Denim Ceket', 'Kargo Pantolon'], ARRAY['%100 Pamuk Denim', 'Selvedge Denim', 'Gabardin']),
    (v_c3, 'Kadın Hazır Giyim', ARRAY['Takım Elbise', 'Krop & Bluz', 'Gömlek', 'Elbise'], ARRAY['Keten', 'Viskon', 'Poplin', 'Saten']),
    (v_c3, 'Oversize & Streetwear', ARRAY['Unisex Hoodie', 'Basic T-Shirt'], ARRAY['3 İplik Şardonlu', '30/1 Süprem']),
    (v_c4, 'Kumaş & Tekstil', ARRAY['Örme Kumaş', 'Ribana & Kaşkorse', 'Stok Kartela'], ARRAY['24/1 Penye Süprem', '30/1 Süprem', '3 İplik Şardonlu', '3 İplik Diagona', 'İnterlok']),
    (v_c5, 'Baskı & Nakış', ARRAY['Emprime Baskı', 'Puff Kabartma', '3D Nakış', 'DTF Baskı'], ARRAY['Pamuk', '3 İplik Şardonlu', 'Kanvas']),
    (v_c6, 'Kadın Hazır Giyim', ARRAY['Blazer Ceket', 'Keten Takım', 'Triko Elbise', 'Abiye'], ARRAY['Keten', 'Krep', 'Saten', 'Triko']),
    (v_c7, 'Dış Giyim & Mont', ARRAY['Kaşe Kaban', 'Şişme Mont', 'Trençkot', 'Bomber Ceket'], ARRAY['Kaşe', 'Bondit', 'Gabardin', 'Suni Deri']),
    (v_c8, 'Spor & Activewear', ARRAY['Tayt', 'Spor Sütyeni', 'Dry-Fit Tişört', 'Eşofman'], ARRAY['Likralı Dalgıç', 'Mikro Polyester', 'İnterlok']),
    (v_c9, 'Kumaş & Tekstil', ARRAY['Dokuma Kumaş', 'Doğal Keten', 'Gömleklik Poplin'], ARRAY['Keten', 'Poplin', 'Viskon', 'Gabardin']),
    (v_c10, 'Baskı & Nakış', ARRAY['Dokuma Etiket', 'Jakron Etiket', 'Nakış Arma', 'Yıkama Talimatı'], ARRAY['Pamuk', 'Saten', 'Kanvas']);

  -- --------------------------------------------------------------------------
  -- 4. 5 Gerçekçi Üretim / Tedarik Talebi (rfq_requests)
  -- --------------------------------------------------------------------------
  INSERT INTO public.rfq_requests (
    id, buyer_id, title, request_type, main_category,
    quantity, target_unit_price, deadline_text, fabric_specs,
    description, reference_images, status, view_count
  )
  VALUES
    (
      '33333333-3333-4333-8333-333333333301',
      v_demo_buyer_id,
      '300 Adet 320gr Heavyweight Oversize T-Shirt Fason Üretimi',
      'fason_uretim',
      'Oversize & Streetwear',
      300,
      245,
      '3 Hafta İçinde',
      '20/1 veya 16/1 %100 Pamuk Compact Penye, 300-320 GSM, kalın 3cm ribana yaka',
      'Yeni çıkacak Sonbahar/Kış kapsül koleksiyonumuz için 3 renk (Antrasit, Ekru, Siyah) toplam 300 adet boxy/oversize kalıp t-shirt ürettirmek istiyoruz. Kumaş dahil komple fiyat ve numune süresi bekliyoruz. Arka sırtta puff baskı olacaktır.',
      ARRAY['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=900&q=80'],
      'open',
      64
    ),
    (
      '33333333-3333-4333-8333-333333333302',
      v_demo_buyer_id,
      '500 Adet 3 İplik Şardonlu Fermuarlı Hoodie (Merter/Güngören)',
      'fason_uretim',
      'Oversize & Streetwear',
      500,
      460,
      '4 Hafta İçinde',
      '420 GSM 3 iplik içi şardonlu %80 pamuk %20 polyester, çift kat kapüşon, YKK metal fermuar',
      'E-ticaret markamız için 2 renk (Lacivert ve Kırçıllı Gri) fermuarlı hoodie fason dikimi arıyoruz. Göğüste küçük nakış logo ve özel ense etiketi takılacak. Kalıbımız PDF/DXF olarak hazır.',
      ARRAY['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=900&q=80'],
      'open',
      89
    ),
    (
      '33333333-3333-4333-8333-333333333303',
      v_demo_buyer_id,
      'Butik İçin 120 Adet Yazlık Keten Gömlek & Pantolon Takım Toptan',
      'hazir_toptan',
      'Kadın Hazır Giyim',
      120,
      580,
      '10 Gün İçinde',
      '%100 doğal keten veya keten-viskon karışım, bej, beyaz ve haki tonları',
      'Bodrum ve online mağazamızda satmak üzere kendi marka etiketimizle hazırlayabileceğimiz seri keten takımlar arıyoruz. Hazır stoklu Osmanbey veya Merter toptancılarından katalog ve fiyat bekliyoruz.',
      ARRAY['https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=900&q=80'],
      'open',
      51
    ),
    (
      '33333333-3333-4333-8333-333333333304',
      v_demo_buyer_id,
      '400 Kg 24/1 Compact Penye Süprem + Uyumlu Ribana Kumaş Tedariki',
      'kumas_tedarik',
      'Kumaş & Tekstil',
      400,
      310,
      'Acil (1 Hafta)',
      '24/1 %100 Pamuk Compact Penye Süprem, 210 GSM, enzim yıkamalı, siyah ve taş rengi',
      'Atölyemizde kesime alınacak t-shirt serisi için çekmezlik testinden geçmiş, uyumlu 1x1 ribanası ile birlikte toplam 400 kg stok kumaş ihtiyacımız var. Zeytinburnu veya Merter teslim tercihimizdir.',
      ARRAY['https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=900&q=80'],
      'open',
      43
    ),
    (
      '33333333-3333-4333-8333-333333333305',
      v_demo_buyer_id,
      '250 Adet Baggy Fit Eskitme Yıkamalı Denim Pantolon Fason',
      'fason_uretim',
      'Denim & Kot',
      250,
      540,
      '5 Hafta İçinde',
      '13.5 oz %100 pamuk non-stretch denim, taş + enzim vintage yıkama',
      'Streetwear koleksiyonumuzun ana parçası olacak 250 adet baggy fit denim pantolon için kalıp + dikim + yıkama + metal düğme/perçin dahil anahtar teslim çalışabilecek atölye arıyoruz.',
      ARRAY['https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=900&q=80'],
      'open',
      72
    )
  ON CONFLICT (id) DO NOTHING;

  -- --------------------------------------------------------------------------
  -- 5. Örnek Üretici Teklifleri, Favoriler ve Etkileşim İstatistikleri
  -- --------------------------------------------------------------------------
  INSERT INTO public.rfq_offers (
    request_id, company_id, supplier_id,
    estimated_unit_price, estimated_days, message, status
  )
  VALUES
    (
      '33333333-3333-4333-8333-333333333301',
      v_c1,
      v_demo_supplier_id,
      235,
      14,
      'Merhaba Kerem Bey, Merter atölyemizde 320 GSM 20/1 compact penye kumaş ve 3cm kalın ribana stoktan mevcuttur. Kumaş, kesim, dikim ve arka sırt puff baskı dahil adet 235 TL fiyat verebiliriz. İlk numuneyi 4 gün içinde hazırlıyoruz.',
      'pending'
    ),
    (
      '33333333-3333-4333-8333-333333333302',
      v_c1,
      v_demo_supplier_id,
      445,
      21,
      '420 GSM 3 iplik içi şardonlu kumaş ve YKK metal fermuar ile 500 adet üretimi 3 haftada teslim edebiliriz. Kalıbınızı inceleyip 5 günde ön numune çıkarabiliriz.',
      'pending'
    )
  ON CONFLICT (request_id, company_id) DO NOTHING;

  INSERT INTO public.favorites (user_id, company_id)
  VALUES
    (v_demo_buyer_id, v_c1),
    (v_demo_buyer_id, v_c3),
    (v_demo_buyer_id, v_c4)
  ON CONFLICT (user_id, company_id) DO NOTHING;

  IF NOT EXISTS (
    SELECT 1 FROM public.lead_interactions WHERE company_id = v_c1
  ) THEN
    INSERT INTO public.lead_interactions (company_id, buyer_id, interaction_type)
    VALUES
      (v_c1, v_demo_buyer_id, 'whatsapp_click'),
      (v_c1, v_demo_buyer_id, 'phone_click'),
      (v_c1, v_demo_buyer_id, 'offer_sent');
  END IF;
END $$;
