import { z } from 'astro/zod';

export const CLIENT_STATUSES = ['prospek', 'aktif', 'selesai', 'nonaktif'] as const;

export type ClientStatus = (typeof CLIENT_STATUSES)[number];

export const CLIENT_STATUS_LABELS: Record<ClientStatus, string> = {
	prospek: 'Prospek',
	aktif: 'Aktif',
	selesai: 'Selesai',
	nonaktif: 'Nonaktif',
};

export type Client = {
	id: number;
	nama: string;
	kontak: string | null;
	sumber: string | null;
	status: ClientStatus;
	catatan: string | null;
	created_at: string;
};

const textField = (label: string, max: number) =>
	z.preprocess(
		(value) => value ?? '',
		z.string().trim().max(max, `${label} maksimal ${max} karakter.`),
	);

export const clientFieldsSchema = z.object({
	nama: z.preprocess(
		(value) => value ?? '',
		z
			.string()
			.trim()
			.min(1, 'Nama wajib diisi.')
			.max(120, 'Nama maksimal 120 karakter.'),
	),
	kontak: textField('Kontak', 200),
	sumber: textField('Sumber', 100),
	status: z.enum(CLIENT_STATUSES, {
		message: 'Status tidak valid.',
	}),
	catatan: textField('Catatan', 4000),
});

export const createClientSchema = clientFieldsSchema;

export const updateClientSchema = clientFieldsSchema.extend({
	id: z.coerce.number().int().positive('ID klien tidak valid.'),
});

export const deleteClientSchema = z.object({
	id: z.coerce.number().int().positive('ID klien tidak valid.'),
});

export type ClientFields = z.infer<typeof clientFieldsSchema>;

export function toClientRecord(input: ClientFields) {
	return {
		nama: input.nama,
		kontak: input.kontak || null,
		sumber: input.sumber || null,
		status: input.status,
		catatan: input.catatan || null,
	};
}
