'use server';

import { AuthService } from '@/features/auth/auth.service';
import { redirect } from 'next/navigation';

export async function loginAction(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  try {
    const { user, error } = await AuthService.login(email, password);

    if (error) {
      return { error: error.message };
    }

    if (user) {
      await AuthService.syncUser(user);
    }
  } catch (err: any) {
    return { error: err.message || 'An unexpected error occurred during login.' };
  }

  let redirectUrl = '/dashboard?login=success';
  try {
    const { createClient } = await import('@/lib/supabase/server');
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const { data: profile } = await supabase
        .from('users')
        .select('role')
        .eq('id', user.id)
        .maybeSingle();
      if (profile?.role === 'admin') {
        redirectUrl = '/admin/dashboard?login=success';
      }
    }
  } catch (err) {
    console.error('Error fetching user role on redirect:', err);
  }

  redirect(redirectUrl);
}

