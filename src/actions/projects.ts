import { ActionError, defineAction } from 'astro:actions';
import { requireUser } from '../lib/auth';
import { syncInvoiceStatus } from '../lib/invoices';
import {
	createPaymentSchema,
	createProjectSchema,
	deletePaymentSchema,
	deleteProjectSchema,
	toPaymentRecord,
	toProjectRecord,
	updateProjectSchema,
} from '../lib/projects';
import { createSupabaseServerClient } from '../lib/supabase';

export const projects = {
	create: defineAction({
		accept: 'form',
		input: createProjectSchema,
		handler: async ({ client_id, ...fields }, context) => {
			await requireUser({
				cookies: context.cookies,
				request: context.request,
			});

			const supabase = createSupabaseServerClient({
				cookies: context.cookies,
				request: context.request,
			});

			const { data, error } = await supabase
				.from('projects')
				.insert({
					client_id,
					...toProjectRecord(fields),
				})
				.select('id')
				.single();

			if (error || !data) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal menyimpan project. Pastikan klien valid.',
				});
			}

			return { id: Number(data.id) };
		},
	}),

	update: defineAction({
		accept: 'form',
		input: updateProjectSchema,
		handler: async ({ id, client_id, ...fields }, context) => {
			await requireUser({
				cookies: context.cookies,
				request: context.request,
			});

			const supabase = createSupabaseServerClient({
				cookies: context.cookies,
				request: context.request,
			});

			const { data, error } = await supabase
				.from('projects')
				.update({
					client_id,
					...toProjectRecord(fields),
				})
				.eq('id', id)
				.select('id')
				.maybeSingle();

			if (error) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal memperbarui project. Silakan coba lagi.',
				});
			}

			if (!data) {
				throw new ActionError({
					code: 'NOT_FOUND',
					message: 'Project tidak ditemukan.',
				});
			}

			return { id };
		},
	}),

	remove: defineAction({
		accept: 'form',
		input: deleteProjectSchema,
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
				.from('projects')
				.delete()
				.eq('id', id)
				.select('id')
				.maybeSingle();

			if (error) {
				if (error.code === '23503') {
					throw new ActionError({
						code: 'BAD_REQUEST',
						message: 'Project masih memiliki pembayaran. Hapus pembayaran dulu.',
					});
				}

				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal menghapus project. Silakan coba lagi.',
				});
			}

			if (!data) {
				throw new ActionError({
					code: 'NOT_FOUND',
					message: 'Project tidak ditemukan.',
				});
			}

			return { id };
		},
	}),
};

export const payments = {
	create: defineAction({
		accept: 'form',
		input: createPaymentSchema,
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
				.from('payments')
				.insert(toPaymentRecord(input))
				.select('id')
				.single();

			if (error || !data) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal menyimpan pembayaran. Silakan coba lagi.',
				});
			}

			await syncInvoiceStatus(supabase, input.project_id);

			return { id: Number(data.id), projectId: input.project_id };
		},
	}),

	remove: defineAction({
		accept: 'form',
		input: deletePaymentSchema,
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
				.from('payments')
				.delete()
				.eq('id', id)
				.select('id, project_id')
				.maybeSingle();

			if (error) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal menghapus pembayaran. Silakan coba lagi.',
				});
			}

			if (!data) {
				throw new ActionError({
					code: 'NOT_FOUND',
					message: 'Pembayaran tidak ditemukan.',
				});
			}

			const paymentRow = data as unknown as { id: number; project_id: number };
			await syncInvoiceStatus(supabase, paymentRow.project_id);

			return { id };
		},
	}),
};
