import { ActionError, defineAction } from 'astro:actions';
import {
	createActivitySchema,
	deleteActivitySchema,
	toActivityRecord,
} from '../lib/activities';
import { requireUser } from '../lib/auth';
import { createSupabaseServerClient } from '../lib/supabase';

export const activities = {
	create: defineAction({
		accept: 'form',
		input: createActivitySchema,
		handler: async (input, context) => {
			await requireUser({
				cookies: context.cookies,
				request: context.request,
			});

			const supabase = createSupabaseServerClient({
				cookies: context.cookies,
				request: context.request,
			});

			if (input.project_id) {
				const { data: project, error: projectError } = await supabase
					.from('projects')
					.select('id, client_id')
					.eq('id', input.project_id)
					.maybeSingle();

				const projectRow = project as unknown as { id: number; client_id: number } | null;

				if (projectError || !projectRow || projectRow.client_id !== input.client_id) {
					throw new ActionError({
						code: 'BAD_REQUEST',
						message: 'Project tidak sesuai dengan klien.',
					});
				}
			}

			const { data, error } = await supabase
				.from('activities')
				.insert(toActivityRecord(input))
				.select('id')
				.single();

			if (error || !data) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal menyimpan aktivitas. Silakan coba lagi.',
				});
			}

			return { id: Number(data.id) };
		},
	}),

	remove: defineAction({
		accept: 'form',
		input: deleteActivitySchema,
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
				.from('activities')
				.delete()
				.eq('id', id)
				.select('id')
				.maybeSingle();

			if (error) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal menghapus aktivitas. Silakan coba lagi.',
				});
			}

			if (!data) {
				throw new ActionError({
					code: 'NOT_FOUND',
					message: 'Aktivitas tidak ditemukan.',
				});
			}

			return { id };
		},
	}),
};
