import type { User } from '@supabase/supabase-js';
import { ActionError } from 'astro:actions';
import { createSupabaseServerClient } from './supabase';

type AuthContext = Parameters<typeof createSupabaseServerClient>[0];

/**
 * Ambil user yang sedang login dengan memvalidasi sesi ke Supabase Auth.
 * Selalu pakai getUser(), jangan getSession(), untuk pengecekan di server.
 */
export async function getUser(context: AuthContext): Promise<User | null> {
  const supabase = createSupabaseServerClient(context);
  const { data, error } = await supabase.auth.getUser();

  if (error) {
    return null;
  }

  return data.user;
}

/**
 * Versi getUser() yang melempar ActionError untuk Astro Actions.
 */
export async function requireUser(context: AuthContext): Promise<User> {
  const user = await getUser(context);

  if (!user) {
    throw new ActionError({
      code: 'UNAUTHORIZED',
      message: 'Sesi tidak valid. Silakan login ulang.',
    });
  }

  return user;
}
