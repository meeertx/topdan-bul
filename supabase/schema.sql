-- ==============================================================================
-- TopdanBul — Veritabanı Şeması, Trigger'lar, İndeksler, RLS ve Storage Ayarları
-- Supabase SQL Editor üzerinde doğrudan çalıştırılabilir.
-- ==============================================================================

-- Gerekli eklentiler
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ==============================================================================
-- 1. TABLOLAR
-- ==============================================================================

-- 1.1. profiles
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text NOT NULL,
  phone text,
  company_name text,
  role text NOT NULL DEFAULT 'buyer' CHECK (role IN ('buyer', 'supplier', 'admin')),
  avatar_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 1.2. companies
CREATE TABLE IF NOT EXISTS public.companies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  company_type text NOT NULL CHECK (
    company_type IN ('fason_atolye', 'toptanci', 'kumas_tedarikci', 'baski_nakis')
  ),
  description text,
  min_order_qty int NOT NULL DEFAULT 50 CHECK (min_order_qty >= 1),
  monthly_capacity int CHECK (monthly_capacity IS NULL OR monthly_capacity >= 0),
  lead_time_days int NOT NULL DEFAULT 14 CHECK (lead_time_days >= 1),
  district text NOT NULL DEFAULT 'Merter',
  neighborhood text,
  full_address text,
  latitude float8,
  longitude float8,
  whatsapp_number text NOT NULL,
  phone_number text,
  instagram_handle text,
  is_verified boolean NOT NULL DEFAULT false,
  is_featured boolean NOT NULL DEFAULT false,
  view_count int NOT NULL DEFAULT 0,
  cover_image_url text,
  gallery_urls text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- 1.3. company_specialties
CREATE TABLE IF NOT EXISTS public.company_specialties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  main_category text NOT NULL,
  sub_tags text[] NOT NULL DEFAULT '{}',
  fabric_types text[] NOT NULL DEFAULT '{}'
);

-- 1.4. rfq_requests
CREATE TABLE IF NOT EXISTS public.rfq_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title text NOT NULL,
  request_type text NOT NULL CHECK (
    request_type IN ('fason_uretim', 'hazir_toptan', 'kumas_tedarik')
  ),
  main_category text NOT NULL,
  quantity int NOT NULL CHECK (quantity >= 1),
  target_unit_price numeric CHECK (target_unit_price IS NULL OR target_unit_price >= 0),
  deadline_text text,
  fabric_specs text,
  description text NOT NULL,
  reference_images text[] NOT NULL DEFAULT '{}',
  status text NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'closed')),
  view_count int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 1.5. rfq_offers
CREATE TABLE IF NOT EXISTS public.rfq_offers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.rfq_requests(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  supplier_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  estimated_unit_price numeric NOT NULL CHECK (estimated_unit_price >= 0),
  estimated_days int NOT NULL CHECK (estimated_days >= 1),
  message text NOT NULL,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (request_id, company_id)
);

-- 1.6. lead_interactions
CREATE TABLE IF NOT EXISTS public.lead_interactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid REFERENCES public.rfq_requests(id) ON DELETE SET NULL,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  buyer_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  interaction_type text NOT NULL CHECK (
    interaction_type IN ('whatsapp_click', 'phone_click', 'offer_sent')
  ),
  created_at timestamptz NOT NULL DEFAULT now()
);

-- 1.7. favorites
CREATE TABLE IF NOT EXISTS public.favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  company_id uuid NOT NULL REFERENCES public.companies(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, company_id)
);

-- ==============================================================================
-- 2. İNDEKSLER (PERFORMANS OPTİMİZASYONU)
-- ==============================================================================

CREATE INDEX IF NOT EXISTS idx_profiles_role ON public.profiles(role);
CREATE INDEX IF NOT EXISTS idx_profiles_email ON public.profiles(email);

CREATE INDEX IF NOT EXISTS idx_companies_slug ON public.companies(slug);
CREATE INDEX IF NOT EXISTS idx_companies_owner_id ON public.companies(owner_id);
CREATE INDEX IF NOT EXISTS idx_companies_type ON public.companies(company_type);
CREATE INDEX IF NOT EXISTS idx_companies_district ON public.companies(district);
CREATE INDEX IF NOT EXISTS idx_companies_moq ON public.companies(min_order_qty);
CREATE INDEX IF NOT EXISTS idx_companies_verified_featured ON public.companies(is_verified, is_featured);
CREATE INDEX IF NOT EXISTS idx_companies_created_at ON public.companies(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_companies_name_trgm ON public.companies USING GIN (name gin_trgm_ops);
CREATE INDEX IF NOT EXISTS idx_companies_desc_trgm ON public.companies USING GIN (description gin_trgm_ops);

CREATE INDEX IF NOT EXISTS idx_company_specialties_company_id ON public.company_specialties(company_id);
CREATE INDEX IF NOT EXISTS idx_company_specialties_main_category ON public.company_specialties(main_category);
CREATE INDEX IF NOT EXISTS idx_company_specialties_sub_tags ON public.company_specialties USING GIN (sub_tags);
CREATE INDEX IF NOT EXISTS idx_company_specialties_fabric_types ON public.company_specialties USING GIN (fabric_types);

CREATE INDEX IF NOT EXISTS idx_rfq_requests_buyer_id ON public.rfq_requests(buyer_id);
CREATE INDEX IF NOT EXISTS idx_rfq_requests_status ON public.rfq_requests(status);
CREATE INDEX IF NOT EXISTS idx_rfq_requests_main_category ON public.rfq_requests(main_category);
CREATE INDEX IF NOT EXISTS idx_rfq_requests_request_type ON public.rfq_requests(request_type);
CREATE INDEX IF NOT EXISTS idx_rfq_requests_created_at ON public.rfq_requests(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_rfq_offers_request_id ON public.rfq_offers(request_id);
CREATE INDEX IF NOT EXISTS idx_rfq_offers_company_id ON public.rfq_offers(company_id);
CREATE INDEX IF NOT EXISTS idx_rfq_offers_supplier_id ON public.rfq_offers(supplier_id);
CREATE INDEX IF NOT EXISTS idx_rfq_offers_status ON public.rfq_offers(status);

CREATE INDEX IF NOT EXISTS idx_lead_interactions_company_id ON public.lead_interactions(company_id);
CREATE INDEX IF NOT EXISTS idx_lead_interactions_type ON public.lead_interactions(interaction_type);
CREATE INDEX IF NOT EXISTS idx_lead_interactions_created_at ON public.lead_interactions(created_at DESC);

CREATE INDEX IF NOT EXISTS idx_favorites_user_id ON public.favorites(user_id);
CREATE INDEX IF NOT EXISTS idx_favorites_company_id ON public.favorites(company_id);

-- ==============================================================================
-- 3. FONKSİYONLAR VE OTOMATİK TRIGGER'LAR
-- ==============================================================================

-- Mevcut kullanıcının rolünü sonsuz döngüsüz döndüren SECURITY DEFINER yardımcı
CREATE OR REPLACE FUNCTION public.current_user_role()
RETURNS text
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT role
  FROM public.profiles
  WHERE id = auth.uid()
  LIMIT 1;
$$;

-- Herkese açık güvenli profil görünümü (email ve phone gibi PII sütunlarını ASLA içermez)
CREATE OR REPLACE VIEW public.public_profiles AS
SELECT
  id,
  full_name,
  company_name,
  avatar_url
FROM public.profiles;

GRANT SELECT ON public.public_profiles TO anon, authenticated;

-- Admin kontrolü (RLS içinde sonsuz döngüyü önlemek için SECURITY DEFINER)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

-- RFQ <-> Teklif çapraz tablo RLS sonsuz döngüsünü önleyen SECURITY DEFINER yardımcıları
CREATE OR REPLACE FUNCTION public.is_rfq_buyer(p_request_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.rfq_requests
    WHERE id = p_request_id
      AND buyer_id = auth.uid()
  );
$$;

CREATE OR REPLACE FUNCTION public.has_supplier_offered(p_request_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.rfq_offers
    WHERE request_id = p_request_id
      AND supplier_id = auth.uid()
  );
$$;

-- updated_at sütununu otomatik güncelleyen trigger fonksiyonu
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

DROP TRIGGER IF EXISTS trg_companies_updated_at ON public.companies;
CREATE TRIGGER trg_companies_updated_at
  BEFORE UPDATE ON public.companies
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Yeni auth.users kaydında otomatik public.profiles kaydı oluşturan trigger
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role text;
  v_full_name text;
BEGIN
  v_role := COALESCE(NEW.raw_user_meta_data ->> 'role', 'buyer');
  IF v_role NOT IN ('buyer', 'supplier') THEN
    v_role := 'buyer';
  END IF;

  v_full_name := COALESCE(
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
    split_part(COALESCE(NEW.email, 'kullanici@topdanbul.com'), '@', 1)
  );

  INSERT INTO public.profiles (id, full_name, email, phone, company_name, role)
  VALUES (
    NEW.id,
    v_full_name,
    COALESCE(NEW.email, ''),
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'phone'), ''),
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'company_name'), ''),
    v_role
  )
  ON CONFLICT (id) DO UPDATE SET
    full_name = EXCLUDED.full_name,
    email = EXCLUDED.email,
    phone = COALESCE(EXCLUDED.phone, public.profiles.phone),
    company_name = COALESCE(EXCLUDED.company_name, public.profiles.company_name),
    updated_at = now();

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Görüntülenme sayaçlarını güvenli şekilde artıran RPC fonksiyonları
CREATE OR REPLACE FUNCTION public.increment_company_view(p_company_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.companies
  SET view_count = view_count + 1
  WHERE id = p_company_id;
$$;

CREATE OR REPLACE FUNCTION public.increment_rfq_view(p_rfq_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE public.rfq_requests
  SET view_count = view_count + 1
  WHERE id = p_rfq_id;
$$;

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLİTİKALARI
-- ==============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.companies ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.company_specialties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfq_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rfq_offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lead_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;

-- ---- profiles ----
-- PII (email, phone) koruması: kullanıcı yalnızca kendi profilini (veya admin tüm profilleri) okuyabilir.
-- Kamuya açık marka/alıcı adı için public.public_profiles görünümü kullanılır.
DROP POLICY IF EXISTS "profiles_select_all" ON public.profiles;
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
  ON public.profiles FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR (auth.uid() = id AND role IN ('buyer', 'supplier'))
  );

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_admin())
  WITH CHECK (
    public.is_admin()
    OR (
      auth.uid() = id
      AND role = public.current_user_role()
    )
  );

DROP POLICY IF EXISTS "profiles_delete_admin" ON public.profiles;
CREATE POLICY "profiles_delete_admin"
  ON public.profiles FOR DELETE
  USING (public.is_admin());

-- ---- companies ----
DROP POLICY IF EXISTS "companies_select_public" ON public.companies;
CREATE POLICY "companies_select_public"
  ON public.companies FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "companies_insert_authenticated" ON public.companies;
CREATE POLICY "companies_insert_authenticated"
  ON public.companies FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR (
      auth.uid() IS NOT NULL
      AND owner_id = auth.uid()
      AND public.current_user_role() = 'supplier'
    )
  );

DROP POLICY IF EXISTS "companies_update_owner_or_admin" ON public.companies;
CREATE POLICY "companies_update_owner_or_admin"
  ON public.companies FOR UPDATE
  USING (owner_id = auth.uid() OR public.is_admin())
  WITH CHECK (owner_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "companies_delete_owner_or_admin" ON public.companies;
CREATE POLICY "companies_delete_owner_or_admin"
  ON public.companies FOR DELETE
  USING (owner_id = auth.uid() OR public.is_admin());

-- ---- company_specialties ----
DROP POLICY IF EXISTS "company_specialties_select_public" ON public.company_specialties;
CREATE POLICY "company_specialties_select_public"
  ON public.company_specialties FOR SELECT
  USING (true);

DROP POLICY IF EXISTS "company_specialties_insert_owner_or_admin" ON public.company_specialties;
CREATE POLICY "company_specialties_insert_owner_or_admin"
  ON public.company_specialties FOR INSERT
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = company_id AND c.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "company_specialties_update_owner_or_admin" ON public.company_specialties;
CREATE POLICY "company_specialties_update_owner_or_admin"
  ON public.company_specialties FOR UPDATE
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = company_id AND c.owner_id = auth.uid()
    )
  )
  WITH CHECK (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = company_id AND c.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "company_specialties_delete_owner_or_admin" ON public.company_specialties;
CREATE POLICY "company_specialties_delete_owner_or_admin"
  ON public.company_specialties FOR DELETE
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = company_id AND c.owner_id = auth.uid()
    )
  );

-- ---- rfq_requests ----
DROP POLICY IF EXISTS "rfq_requests_select_visible" ON public.rfq_requests;
CREATE POLICY "rfq_requests_select_visible"
  ON public.rfq_requests FOR SELECT
  USING (
    status = 'open'
    OR buyer_id = auth.uid()
    OR public.is_admin()
    OR public.has_supplier_offered(id)
  );

DROP POLICY IF EXISTS "rfq_requests_insert_buyer" ON public.rfq_requests;
CREATE POLICY "rfq_requests_insert_buyer"
  ON public.rfq_requests FOR INSERT
  WITH CHECK (auth.uid() = buyer_id);

DROP POLICY IF EXISTS "rfq_requests_update_buyer_or_admin" ON public.rfq_requests;
CREATE POLICY "rfq_requests_update_buyer_or_admin"
  ON public.rfq_requests FOR UPDATE
  USING (buyer_id = auth.uid() OR public.is_admin())
  WITH CHECK (buyer_id = auth.uid() OR public.is_admin());

DROP POLICY IF EXISTS "rfq_requests_delete_buyer_or_admin" ON public.rfq_requests;
CREATE POLICY "rfq_requests_delete_buyer_or_admin"
  ON public.rfq_requests FOR DELETE
  USING (buyer_id = auth.uid() OR public.is_admin());

-- ---- rfq_offers ----
DROP POLICY IF EXISTS "rfq_offers_select_participants" ON public.rfq_offers;
CREATE POLICY "rfq_offers_select_participants"
  ON public.rfq_offers FOR SELECT
  USING (
    supplier_id = auth.uid()
    OR public.is_admin()
    OR public.is_rfq_buyer(request_id)
  );

DROP POLICY IF EXISTS "rfq_offers_insert_supplier" ON public.rfq_offers;
CREATE POLICY "rfq_offers_insert_supplier"
  ON public.rfq_offers FOR INSERT
  WITH CHECK (
    supplier_id = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = company_id AND c.owner_id = auth.uid()
    )
    AND EXISTS (
      SELECT 1 FROM public.rfq_requests r
      WHERE r.id = request_id AND r.status = 'open' AND r.buyer_id <> auth.uid()
    )
  );

DROP POLICY IF EXISTS "rfq_offers_update_participants" ON public.rfq_offers;
CREATE POLICY "rfq_offers_update_participants"
  ON public.rfq_offers FOR UPDATE
  USING (
    public.is_admin()
    OR public.is_rfq_buyer(request_id)
    OR (supplier_id = auth.uid() AND status = 'pending')
  )
  WITH CHECK (
    public.is_admin()
    OR public.is_rfq_buyer(request_id)
    OR (supplier_id = auth.uid() AND status = 'pending')
  );

DROP POLICY IF EXISTS "rfq_offers_delete_supplier_or_admin" ON public.rfq_offers;
CREATE POLICY "rfq_offers_delete_supplier_or_admin"
  ON public.rfq_offers FOR DELETE
  USING (supplier_id = auth.uid() OR public.is_admin());

-- ---- lead_interactions ----
DROP POLICY IF EXISTS "lead_interactions_select_owner_or_buyer" ON public.lead_interactions;
CREATE POLICY "lead_interactions_select_owner_or_buyer"
  ON public.lead_interactions FOR SELECT
  USING (
    buyer_id = auth.uid()
    OR public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.companies c
      WHERE c.id = company_id AND c.owner_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "lead_interactions_insert_public" ON public.lead_interactions;
CREATE POLICY "lead_interactions_insert_public"
  ON public.lead_interactions FOR INSERT
  WITH CHECK (
    buyer_id IS NULL
    OR buyer_id = auth.uid()
    OR (
      interaction_type = 'offer_sent'
      AND EXISTS (
        SELECT 1 FROM public.companies c
        WHERE c.id = company_id AND c.owner_id = auth.uid()
      )
    )
  );

DROP POLICY IF EXISTS "lead_interactions_delete_admin" ON public.lead_interactions;
CREATE POLICY "lead_interactions_delete_admin"
  ON public.lead_interactions FOR DELETE
  USING (public.is_admin());

-- ---- favorites ----
DROP POLICY IF EXISTS "favorites_select_own" ON public.favorites;
CREATE POLICY "favorites_select_own"
  ON public.favorites FOR SELECT
  USING (user_id = auth.uid());

DROP POLICY IF EXISTS "favorites_insert_own" ON public.favorites;
CREATE POLICY "favorites_insert_own"
  ON public.favorites FOR INSERT
  WITH CHECK (user_id = auth.uid());

DROP POLICY IF EXISTS "favorites_delete_own" ON public.favorites;
CREATE POLICY "favorites_delete_own"
  ON public.favorites FOR DELETE
  USING (user_id = auth.uid());

-- ==============================================================================
-- 5. SUPABASE STORAGE BUCKET'LARI VE POLİTİKALARI
-- ==============================================================================

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'company-images',
    'company-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  ),
  (
    'rfq-images',
    'rfq-images',
    true,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']
  )
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Herkese okuma (SELECT) yetkisi
DROP POLICY IF EXISTS "storage_public_select_topdanbul" ON storage.objects;
CREATE POLICY "storage_public_select_topdanbul"
  ON storage.objects FOR SELECT
  USING (bucket_id IN ('company-images', 'rfq-images'));

-- Giriş yapmış kullanıcılara yalnızca kendi <user_id>/ klasörlerine yükleme (INSERT) yetkisi
DROP POLICY IF EXISTS "storage_authenticated_insert_topdanbul" ON storage.objects;
CREATE POLICY "storage_authenticated_insert_topdanbul"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id IN ('company-images', 'rfq-images')
    AND (
      public.is_admin()
      OR (storage.foldername(name))[1] = auth.uid()::text
    )
  );

-- Giriş yapmış kullanıcılara kendi yüklediklerini güncelleme (UPDATE) yetkisi
DROP POLICY IF EXISTS "storage_authenticated_update_topdanbul" ON storage.objects;
CREATE POLICY "storage_authenticated_update_topdanbul"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (
    bucket_id IN ('company-images', 'rfq-images')
    AND (owner = auth.uid() OR public.is_admin())
  );

-- Giriş yapmış kullanıcılara kendi yüklediklerini silme (DELETE) yetkisi
DROP POLICY IF EXISTS "storage_authenticated_delete_topdanbul" ON storage.objects;
CREATE POLICY "storage_authenticated_delete_topdanbul"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (
    bucket_id IN ('company-images', 'rfq-images')
    AND (owner = auth.uid() OR public.is_admin())
  );

-- 3.7. Ölçeklenebilir tam metin + uzmanlık/kumaş arama RPC'si (500+ firma için)
CREATE OR REPLACE FUNCTION public.search_company_ids(p_query text)
RETURNS TABLE(company_id uuid)
LANGUAGE sql
STABLE
SECURITY INVOKER
AS $$
  WITH term AS (
    SELECT '%' || trim(coalesce(p_query, '')) || '%' AS pat
  )
  SELECT DISTINCT c.id AS company_id
  FROM public.companies c
  LEFT JOIN public.company_specialties cs ON cs.company_id = c.id
  CROSS JOIN term t
  WHERE length(trim(coalesce(p_query, ''))) > 0
    AND (
      c.name ILIKE t.pat
      OR coalesce(c.description, '') ILIKE t.pat
      OR c.district ILIKE t.pat
      OR coalesce(c.neighborhood, '') ILIKE t.pat
      OR coalesce(cs.main_category, '') ILIKE t.pat
      OR array_to_string(coalesce(cs.sub_tags, '{}'), ' ') ILIKE t.pat
      OR array_to_string(coalesce(cs.fabric_types, '{}'), ' ') ILIKE t.pat
    );
$$;

GRANT EXECUTE ON FUNCTION public.search_company_ids(text) TO anon, authenticated, service_role;

-- ==============================================================================
-- 6. ROL BAZLI TABLO VE FONKSİYON YETKİLERİ (PostgreSQL 17 / Supabase 2026+)
-- ==============================================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;

-- Sunucu tarafı Admin & Webhook istemcisi (service_role)
GRANT ALL ON ALL TABLES IN SCHEMA public TO service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO service_role;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO service_role;

-- Anonim ziyaretçiler (profiles tablosuna HİÇ erişim verilmez — PII koruması)
GRANT SELECT ON
  public.companies,
  public.company_specialties,
  public.rfq_requests,
  public.rfq_offers,
  public.public_profiles
TO anon;
GRANT INSERT ON public.lead_interactions TO anon;
GRANT EXECUTE ON FUNCTION
  public.increment_company_view(uuid),
  public.increment_rfq_view(uuid)
TO anon;

-- Giriş yapmış kullanıcılar (tüm satır erişimleri yukarıdaki RLS kurallarıyla sınırlıdır)
GRANT SELECT, INSERT, UPDATE, DELETE ON
  public.profiles,
  public.companies,
  public.company_specialties,
  public.rfq_requests,
  public.rfq_offers,
  public.lead_interactions,
  public.favorites
TO authenticated;
GRANT SELECT ON public.public_profiles TO authenticated;
GRANT EXECUTE ON FUNCTION
  public.is_admin(),
  public.current_user_role(),
  public.is_rfq_buyer(uuid),
  public.has_supplier_offered(uuid),
  public.increment_company_view(uuid),
  public.increment_rfq_view(uuid)
TO authenticated;
