import { ActionError, defineAction } from 'astro:actions';
import { z } from 'astro/zod';
import { requireUser } from '../lib/auth';
import { createSupabaseServerClient } from '../lib/supabase';

export const auth = {
	login: defineAction({
		accept: 'form',
		input: z.object({
			email: z.email('Email tidak valid.'),
			password: z.string().min(1, 'Password wajib diisi.'),
		}),
		handler: async ({ email, password }, context) => {
			const supabase = createSupabaseServerClient({
				cookies: context.cookies,
				request: context.request,
			});

			const { data, error } = await supabase.auth.signInWithPassword({
				email,
				password,
			});

			if (error || !data.user) {
				throw new ActionError({
					code: 'UNAUTHORIZED',
					message: 'Email atau password salah.',
				});
			}

			return { userId: data.user.id };
		},
	}),

	logout: defineAction({
		accept: 'form',
		handler: async (_input, context) => {
			await requireUser({
				cookies: context.cookies,
				request: context.request,
			});

			const supabase = createSupabaseServerClient({
				cookies: context.cookies,
				request: context.request,
			});

			const { error } = await supabase.auth.signOut();

			if (error) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal keluar. Silakan coba lagi.',
				});
			}

			return { success: true };
		},
	}),
};
