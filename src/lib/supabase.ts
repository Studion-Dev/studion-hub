import { createServerClient } from '@supabase/ssr';
import type { AstroCookies } from 'astro';
import { SUPABASE_ANON_KEY, SUPABASE_URL } from 'astro:env/server';

type SupabaseServerClientOptions = {
  cookies: AstroCookies;
  request: Request;
  /** Dipakai middleware untuk meneruskan header cache dari @supabase/ssr. */
  onSetHeaders?: (headers: Record<string, string>) => void;
};

function parseCookieHeader(header: string | null): { name: string; value: string }[] {
  if (!header) {
    return [];
  }

  const parsed: { name: string; value: string }[] = [];

  for (const part of header.split(';')) {
    const separator = part.indexOf('=');

    if (separator === -1) {
      continue;
    }

    const name = part.slice(0, separator).trim();
    let value = part.slice(separator + 1).trim();

    if (!name) {
      continue;
    }

    if (value.startsWith('"') && value.endsWith('"')) {
      value = value.slice(1, -1);
    }

    try {
      value = decodeURIComponent(value);
    } catch {
      // Biarkan nilai apa adanya kalau bukan URI-encoded.
    }

    parsed.push({ name, value });
  }

  return parsed;
}

/**
 * Supabase client untuk kode server (halaman, endpoint, action, middleware).
 * Sesi disimpan di cookie lewat @supabase/ssr, bukan localStorage.
 */
export function createSupabaseServerClient({
  cookies,
  request,
  onSetHeaders,
}: SupabaseServerClientOptions) {
  return createServerClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    cookies: {
      getAll() {
        return parseCookieHeader(request.headers.get('cookie'));
      },
      setAll(cookiesToSet, headersToSet) {
        for (const { name, value, options } of cookiesToSet) {
          cookies.set(name, value, options);
        }

        if (onSetHeaders && Object.keys(headersToSet).length > 0) {
          onSetHeaders(headersToSet);
        }
      },
    },
  });
}
