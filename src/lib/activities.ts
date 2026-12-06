import { z } from 'astro/zod';

export const ACTIVITY_TYPES = ['chat', 'meeting', 'milestone', 'catatan'] as const;

export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
	chat: 'Chat',
	meeting: 'Meeting',
	milestone: 'Milestone',
	catatan: 'Catatan',
};

export type Activity = {
	id: number;
	client_id: number;
	project_id: number | null;
	tipe: ActivityType;
	isi: string;
	waktu: string;
};

export type ActivityWithProject = Activity & {
	projects: { nama: string } | null;
};

const waktuField = z.preprocess(
	(value) => value ?? '',
	z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/, 'Waktu tidak valid.')
		.refine((value) => !Number.isNaN(new Date(`${value}:00+07:00`).getTime()), {
			message: 'Waktu tidak valid.',
		}),
);

const optionalProjectField = z.preprocess(
	(value) => (value === '' || value === null || value === undefined ? undefined : value),
	z.coerce.number().int().positive('Project tidak valid.').optional(),
);

export const createActivitySchema = z.object({
	client_id: z.coerce.number().int().positive('Klien tidak valid.'),
	project_id: optionalProjectField,
	tipe: z.enum(ACTIVITY_TYPES, { message: 'Tipe aktivitas tidak valid.' }),
	isi: z.preprocess(
		(value) => value ?? '',
		z
			.string()
			.trim()
			.min(1, 'Isi aktivitas wajib diisi.')
			.max(4000, 'Isi aktivitas maksimal 4000 karakter.'),
	),
	waktu: waktuField,
});

export const deleteActivitySchema = z.object({
	id: z.coerce.number().int().positive('ID aktivitas tidak valid.'),
});

export type ActivityFields = z.infer<typeof createActivitySchema>;

export function jakartaLocalToIso(value: string): string {
	return new Date(`${value}:00+07:00`).toISOString();
}

export function toActivityRecord(input: ActivityFields) {
	return {
		client_id: input.client_id,
		project_id: input.project_id ?? null,
		tipe: input.tipe,
		isi: input.isi,
		waktu: jakartaLocalToIso(input.waktu),
	};
}
