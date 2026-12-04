'use server';

import { revalidatePath } from 'next/cache';
import {
  createServerSupabaseClient,
  isSupabaseConfigured,
} from '@/lib/supabase/server';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import {
  forgotPasswordSchema,
  loginSchema,
  profileUpdateSchema,
  registerSchema,
  updatePasswordSchema,
  type ForgotPasswordInput,
  type LoginInput,
  type ProfileUpdateInput,
  type RegisterInput,
  type UpdatePasswordInput,
} from '@/lib/validations';
import { sendWelcomeEmail } from '@/lib/resend';
import { MOCK_ACCOUNTS } from '@/lib/mock-data';
import {
  clearMockSessionCookie,
  setMockSessionCookie,
} from '@/lib/mock-auth';
import {
  checkDistributedRateLimit,
  getClientIdentifier,
} from '@/lib/rate-limit';
import { getAppUrl } from '@/lib/utils';
import type { ActionResponse, UserRole } from '@/types/database';

function translateSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'E-posta adresi veya şifre hatalı. Lütfen bilgilerinizi kontrol edin.';
  }
  if (lower.includes('email not confirmed')) {
    return 'E-posta adresiniz henüz doğrulanmamış. Lütfen gelen kutunuzu kontrol edin.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Bu e-posta adresi ile kayıtlı bir hesap zaten bulunuyor.';
  }
  if (lower.includes('password should be at least')) {
    return 'Şifreniz en az 6 karakter uzunluğunda olmalıdır.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'Çok fazla deneme yaptınız. Lütfen birkaç dakika sonra tekrar deneyin.';
  }
  return 'İşlem sırasında bir hata oluştu. Lütfen tekrar deneyin.';
}

export async function registerAction(
  input: RegisterInput
): Promise<ActionResponse<{ role: UserRole; needsEmailConfirmation: boolean }>> {
  try {
    const rate = await checkDistributedRateLimit({
      key: `auth:register:${getClientIdentifier()}`,
      limit: 6,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return {
        success: false,
        message: `Çok fazla kayıt denemesi yaptınız. Lütfen ${Math.ceil(rate.retryAfterSec / 60)} dakika sonra tekrar deneyin.`,
      };
    }

    const parsed = registerSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Lütfen formdaki eksikleri kontrol edin.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    if (!isSupabaseConfigured()) {
      setMockSessionCookie(parsed.data.role);
      revalidatePath('/', 'layout');
      return {
        success: true,
        message: 'TopdanBul’a hoş geldiniz! Demo oturumunuz açıldı.',
        data: {
          role: parsed.data.role,
          needsEmailConfirmation: false,
        },
      };
    }

    const {
      email,
      password,
      full_name,
      phone,
      company_name,
      role,
      marketing_consent,
    } = parsed.data;
    const supabase = createServerSupabaseClient();
    const callbackUrl = `${getAppUrl()}/auth/callback`;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: callbackUrl,
        data: {
          full_name,
          phone: phone || null,
          company_name: company_name?.trim() || null,
          role,
          marketing_consent: Boolean(marketing_consent),
          marketing_consent_at: marketing_consent
            ? new Date().toISOString()
            : null,
        },
      },
    });

    if (error) {
      return {
        success: false,
        message: translateSupabaseAuthError(error.message),
      };
    }

    if (!data.user) {
      return {
        success: false,
        message: 'Hesap oluşturulamadı. Lütfen tekrar deneyin.',
      };
    }

    // Hoş geldin e-postasını güvenli şekilde gönder (serverless ortamda kesilmemesi için await)
    await sendWelcomeEmail({
      to: email,
      fullName: full_name,
      role,
    });

    revalidatePath('/', 'layout');

    const needsEmailConfirmation = !data.session;
    return {
      success: true,
      message: needsEmailConfirmation
        ? 'Kaydınız oluşturuldu! E-posta kutunuzdaki doğrulama bağlantısına tıklayarak giriş yapabilirsiniz.'
        : 'TopdanBul’a hoş geldiniz! Hesabınız başarıyla oluşturuldu.',
      data: {
        role,
        needsEmailConfirmation,
      },
    };
  } catch (err) {
    console.error('[registerAction] Hata:', err);
    return {
      success: false,
      message: 'Kayıt işlemi sırasında beklenmeyen bir sunucu hatası oluştu.',
    };
  }
}

export async function loginAction(
  input: LoginInput,
  expectedRole?: 'buyer' | 'supplier'
): Promise<ActionResponse<{ role: UserRole }>> {
  try {
    const rate = await checkDistributedRateLimit({
      key: `auth:login:${getClientIdentifier()}`,
      limit: 12,
      windowMs: 10 * 60 * 1000,
    });
    if (!rate.allowed) {
      return {
        success: false,
        message: `Çok fazla giriş denemesi yaptınız. Lütfen ${Math.ceil(rate.retryAfterSec / 60)} dakika sonra tekrar deneyin.`,
      };
    }

    const parsed = loginSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Lütfen geçerli bir e-posta ve şifre girin.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    if (!isSupabaseConfigured()) {
      const normalizedEmail = parsed.data.email.trim().toLowerCase();
      const matched = Object.values(MOCK_ACCOUNTS).find(
        (acc) =>
          acc.email.toLowerCase() === normalizedEmail &&
          acc.password === parsed.data.password
      );

      if (!matched) {
        return {
          success: false,
          message:
            'E-posta veya şifre hatalı. Demo hesaplar: musteri@topdanbul.com, uretici@topdanbul.com veya admin@topdanbul.com (Şifre: 123456)',
        };
      }

      if (
        expectedRole &&
        matched.key !== 'admin' &&
        matched.key !== expectedRole
      ) {
        return {
          success: false,
          message:
            matched.key === 'supplier'
              ? 'Bu e-posta Üretici / Toptancı hesabıdır. Lütfen "Üretici Girişi" sekmesinden giriş yapın.'
              : 'Bu e-posta Müşteri / Marka hesabıdır. Lütfen "Müşteri Girişi" sekmesinden giriş yapın.',
        };
      }

      setMockSessionCookie(matched.key);
      revalidatePath('/', 'layout');

      return {
        success: true,
        message:
          matched.key === 'admin'
            ? 'Yönetici saha ekranına yönlendiriliyorsunuz...'
            : matched.key === 'supplier'
            ? 'Üretici paneline yönlendiriliyorsunuz...'
            : 'Müşteri paneline yönlendiriliyorsunuz...',
        data: {
          role: matched.profile.role,
        },
      };
    }

    const supabase = createServerSupabaseClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error || !data.user) {
      return {
        success: false,
        message: translateSupabaseAuthError(error?.message ?? 'Invalid login credentials'),
      };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', data.user.id)
      .single();

    const actualRole: UserRole = profile?.role ?? 'buyer';

    // Seçilen giriş türü ile hesap rolü uyuşmuyorsa (admin hariç) kullanıcıyı doğru sekmeye yönlendir
    if (
      expectedRole &&
      actualRole !== 'admin' &&
      actualRole !== expectedRole
    ) {
      await supabase.auth.signOut();
      return {
        success: false,
        message:
          actualRole === 'supplier'
            ? 'Bu e-posta Üretici / Toptancı hesabı olarak kayıtlıdır. Lütfen "Üretici Girişi" sekmesinden giriş yapın.'
            : 'Bu e-posta Müşteri / Marka hesabı olarak kayıtlıdır. Lütfen "Müşteri Girişi" sekmesinden giriş yapın.',
      };
    }

    revalidatePath('/', 'layout');

    return {
      success: true,
      message:
        actualRole === 'supplier'
          ? 'Üretici paneline yönlendiriliyorsunuz...'
          : actualRole === 'admin'
          ? 'Yönetici paneline yönlendiriliyorsunuz...'
          : 'Müşteri paneline yönlendiriliyorsunuz...',
      data: {
        role: actualRole,
      },
    };
  } catch (err) {
    console.error('[loginAction] Hata:', err);
    return {
      success: false,
      message: 'Giriş yapılırken beklenmeyen bir hata oluştu.',
    };
  }
}

export async function logoutAction(): Promise<ActionResponse> {
  try {
    if (!isSupabaseConfigured()) {
      clearMockSessionCookie();
      revalidatePath('/', 'layout');
      return {
        success: true,
        message: 'Oturumunuz güvenli şekilde kapatıldı.',
      };
    }

    const supabase = createServerSupabaseClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return {
        success: false,
        message: 'Çıkış yapılırken bir sorun oluştu.',
      };
    }

    revalidatePath('/', 'layout');
    return {
      success: true,
      message: 'Oturumunuz güvenli şekilde kapatıldı.',
    };
  } catch (err) {
    console.error('[logoutAction] Hata:', err);
    return {
      success: false,
      message: 'Çıkış işlemi sırasında beklenmeyen bir hata oluştu.',
    };
  }
}

export async function updateProfileAction(
  input: ProfileUpdateInput
): Promise<ActionResponse> {
  try {
    const parsed = profileUpdateSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Lütfen profil bilgilerinizi kontrol edin.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    if (!isSupabaseConfigured()) {
      revalidatePath('/panel', 'layout');
      return {
        success: true,
        message: 'Profil bilgileriniz güncellendi.',
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Profilinizi güncellemek için giriş yapmalısınız.',
      };
    }

    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: parsed.data.full_name,
        phone: parsed.data.phone || null,
        company_name: parsed.data.company_name?.trim() || null,
      })
      .eq('id', user.id);

    if (error) {
      console.error('[updateProfileAction] DB hatası:', error);
      return {
        success: false,
        message: 'Profil güncellenemedi. Lütfen tekrar deneyin.',
      };
    }

    revalidatePath('/panel', 'layout');
    return {
      success: true,
      message: 'Profil bilgileriniz başarıyla güncellendi.',
    };
  } catch (err) {
    console.error('[updateProfileAction] Hata:', err);
    return {
      success: false,
      message: 'Profil güncellenirken beklenmeyen bir hata oluştu.',
    };
  }
}

export async function requestPasswordResetAction(
  input: ForgotPasswordInput
): Promise<ActionResponse> {
  try {
    const rate = await checkDistributedRateLimit({
      key: `auth:reset:${getClientIdentifier()}`,
      limit: 5,
      windowMs: 15 * 60 * 1000,
    });
    if (!rate.allowed) {
      return {
        success: false,
        message: `Çok fazla şifre sıfırlama talebi gönderdiniz. Lütfen ${Math.ceil(rate.retryAfterSec / 60)} dakika sonra tekrar deneyin.`,
      };
    }

    const parsed = forgotPasswordSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Lütfen geçerli bir e-posta adresi girin.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    if (!isSupabaseConfigured()) {
      return {
        success: true,
        message:
          'Eğer bu e-posta sistemde kayıtlıysa şifre sıfırlama bağlantısı gönderildi. (Demo modunda şifreler 123456 olarak sabittir.)',
      };
    }

    const supabase = createServerSupabaseClient();
    const redirectTo = `${getAppUrl()}/auth/callback?type=recovery&next=/sifre-guncelle`;

    const { error } = await supabase.auth.resetPasswordForEmail(
      parsed.data.email,
      { redirectTo }
    );

    if (error) {
      console.error('[requestPasswordResetAction] Hata:', error);
      // Hesap varlığını dışarıya ifşa etmemek için rate limit dışı hatalarda genel başarı dön
      if (error.message.toLowerCase().includes('rate limit')) {
        return {
          success: false,
          message: 'Çok fazla deneme yaptınız. Lütfen birkaç dakika sonra tekrar deneyin.',
        };
      }
    }

    return {
      success: true,
      message:
        'Eğer bu e-posta adresiyle kayıtlı bir hesabınız varsa, şifre sıfırlama bağlantısı gelen kutunuza gönderildi.',
    };
  } catch (err) {
    console.error('[requestPasswordResetAction] Beklenmeyen hata:', err);
    return {
      success: false,
      message: 'Şifre sıfırlama talebi sırasında beklenmeyen bir hata oluştu.',
    };
  }
}

export async function updatePasswordAction(
  input: UpdatePasswordInput
): Promise<ActionResponse> {
  try {
    const parsed = updatePasswordSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: 'Lütfen şifre alanlarını kontrol edin.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    if (!isSupabaseConfigured()) {
      return {
        success: true,
        message: 'Yeni şifreniz demo modunda kaydedildi. Giriş yapabilirsiniz.',
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message:
          'Şifre sıfırlama bağlantınızın süresi dolmuş olabilir. Lütfen yeniden şifre sıfırlama talebi oluşturun.',
      };
    }

    const { error } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });

    if (error) {
      return {
        success: false,
        message: translateSupabaseAuthError(error.message),
      };
    }

    return {
      success: true,
      message: 'Şifreniz başarıyla güncellendi! Yeni şifrenizle devam edebilirsiniz.',
    };
  } catch (err) {
    console.error('[updatePasswordAction] Hata:', err);
    return {
      success: false,
      message: 'Şifre güncellenirken beklenmeyen bir hata oluştu.',
    };
  }
}

export async function deleteMyAccountAction(
  confirmationText: string
): Promise<ActionResponse> {
  try {
    const normalized = confirmationText.trim().toLocaleUpperCase('tr-TR');
    if (normalized !== 'SİL' && normalized !== 'SIL') {
      return {
        success: false,
        message: 'Onaylamak için kutucuğa SİL yazmalısınız.',
      };
    }

    if (!isSupabaseConfigured()) {
      clearMockSessionCookie();
      revalidatePath('/', 'layout');
      return {
        success: true,
        message: 'Demo oturumunuz ve yerel tercihleriniz temizlendi.',
      };
    }

    const supabase = createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return {
        success: false,
        message: 'Bu işlem için hesabınıza giriş yapmış olmalısınız.',
      };
    }

    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    if (profile?.role === 'admin') {
      return {
        success: false,
        message:
          'Yönetici hesapları güvenlik gereği panelden doğrudan silinemez.',
      };
    }

    const adminClient = createAdminSupabaseClient();
    const { error: deleteErr } = await adminClient.auth.admin.deleteUser(
      user.id
    );

    if (deleteErr) {
      console.error('[deleteMyAccountAction] Silme hatası:', deleteErr);
      return {
        success: false,
        message:
          'Hesabınız şu an silinemedi. KVKK destek e-postamız üzerinden anında destek alabilirsiniz.',
      };
    }

    await supabase.auth.signOut();
    revalidatePath('/', 'layout');

    return {
      success: true,
      message:
        'Hesabınız ve ilişkili kişisel verileriniz KVKK kapsamında kalıcı olarak silindi.',
    };
  } catch (err) {
    console.error('[deleteMyAccountAction] Beklenmeyen hata:', err);
    return {
      success: false,
      message: 'Hesap silme işlemi sırasında beklenmeyen bir hata oluştu.',
    };
  }
}
