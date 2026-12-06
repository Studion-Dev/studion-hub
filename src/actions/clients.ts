import { ActionError, defineAction } from 'astro:actions';
import { requireUser } from '../lib/auth';
import {
	createClientSchema,
	deleteClientSchema,
	toClientRecord,
	updateClientSchema,
} from '../lib/clients';
import { createSupabaseServerClient } from '../lib/supabase';

export const clients = {
	create: defineAction({
		accept: 'form',
		input: createClientSchema,
		handler: async (input, context) => {
			await requireUser({
				cookies: context.cookies,
				request: context.request,
			});

			const supabase = createSupabaseServerClient({
				cookies: context.cookies,
				request: context.request,
			});

			const { data, error } = await supabase
				.from('clients')
				.insert(toClientRecord(input))
				.select('id')
				.single();

			if (error || !data) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal menyimpan klien. Silakan coba lagi.',
				});
			}

			return { id: Number(data.id) };
		},
	}),

	update: defineAction({
		accept: 'form',
		input: updateClientSchema,
		handler: async (input, context) => {
			await requireUser({
				cookies: context.cookies,
				request: context.request,
			});

			const { id, ...fields } = input;
			const supabase = createSupabaseServerClient({
				cookies: context.cookies,
				request: context.request,
			});

			const { data, error } = await supabase
				.from('clients')
				.update(toClientRecord(fields))
				.eq('id', id)
				.select('id')
				.maybeSingle();

			if (error) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal memperbarui klien. Silakan coba lagi.',
				});
			}

			if (!data) {
				throw new ActionError({
					code: 'NOT_FOUND',
					message: 'Klien tidak ditemukan.',
				});
			}

			return { id };
		},
	}),

	remove: defineAction({
		accept: 'form',
		input: deleteClientSchema,
		handler: async ({ id }, context) => {
			await requireUser({
				cookies: context.cookies,
				request: context.request,
			});

			const supabase = createSupabaseServerClient({
				cookies: context.cookies,
				request: context.request,
			});

			const { data, error } = await supabase
				.from('clients')
				.delete()
				.eq('id', id)
				.select('id')
				.maybeSingle();

			if (error) {
				if (error.code === '23503') {
					throw new ActionError({
						code: 'BAD_REQUEST',
						message: 'Klien masih memiliki project. Hapus project terlebih dahulu.',
					});
				}

				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal menghapus klien. Silakan coba lagi.',
				});
			}

			if (!data) {
				throw new ActionError({
					code: 'NOT_FOUND',
					message: 'Klien tidak ditemukan.',
				});
			}

			return { id };
		},
	}),
};
