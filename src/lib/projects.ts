import { z } from 'astro/zod';

export const PROJECT_STATUSES = ['berjalan', 'selesai', 'batal'] as const;

export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
	berjalan: 'Berjalan',
	selesai: 'Selesai',
	batal: 'Batal',
};

export const PAYMENT_TYPES = ['dp', 'pelunasan', 'lainnya'] as const;

export type PaymentType = (typeof PAYMENT_TYPES)[number];

export const PAYMENT_TYPE_LABELS: Record<PaymentType, string> = {
	dp: 'DP',
	pelunasan: 'Pelunasan',
	lainnya: 'Lainnya',
};

export type PaymentStatus = 'lunas' | 'sebagian' | 'belum';

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
	lunas: 'Lunas',
	sebagian: 'Sebagian',
	belum: 'Belum bayar',
};

export type Project = {
	id: number;
	client_id: number;
	nama: string;
	total_harga: number;
	status: ProjectStatus;
	deadline: string | null;
	created_at: string;
};

export type Payment = {
	id: number;
	project_id: number;
	jenis: PaymentType;
	jumlah: number;
	tanggal: string;
	catatan: string | null;
	created_at: string;
};

export type ProjectSummary = {
	paid: number;
	remaining: number;
	status: PaymentStatus;
	progress: number;
};

export function summarizeProject(
	project: Pick<Project, 'total_harga'>,
	payments: Pick<Payment, 'jumlah'>[],
): ProjectSummary {
	const paid = payments.reduce((total, payment) => total + payment.jumlah, 0);
	const remaining = Math.max(project.total_harga - paid, 0);

	let status: PaymentStatus = 'belum';

	if (project.total_harga > 0 && paid >= project.total_harga) {
		status = 'lunas';
	} else if (paid > 0) {
		status = 'sebagian';
	}

	return {
		paid,
		remaining,
		status,
		progress:
			project.total_harga > 0
				? Math.min(paid / project.total_harga, 1)
				: 0,
	};
}

const textField = (label: string, max: number) =>
	z.preprocess(
		(value) => value ?? '',
		z.string().trim().max(max, `${label} maksimal ${max} karakter.`),
	);

const optionalDateField = z.preprocess(
	(value) => value ?? '',
	z
		.string()
		.regex(/^$|^\d{4}-\d{2}-\d{2}$/, 'Tanggal tidak valid.')
		.refine((value) => !value || !Number.isNaN(new Date(`${value}T00:00:00+07:00`).getTime()), {
			message: 'Tanggal tidak valid.',
		}),
);

const requiredDateField = z.preprocess(
	(value) => value ?? '',
	z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal wajib diisi.')
		.refine((value) => !Number.isNaN(new Date(`${value}T00:00:00+07:00`).getTime()), {
			message: 'Tanggal tidak valid.',
		}),
);

const moneyField = z.coerce
	.number()
	.int('Nominal harus bilangan bulat.')
	.min(0, 'Nominal tidak boleh negatif.')
	.max(2_000_000_000, 'Nominal terlalu besar.');

export const projectFieldsSchema = z.object({
	nama: z.preprocess(
		(value) => value ?? '',
		z
			.string()
			.trim()
			.min(1, 'Nama project wajib diisi.')
			.max(150, 'Nama project maksimal 150 karakter.'),
	),
	total_harga: moneyField,
	status: z.enum(PROJECT_STATUSES, { message: 'Status project tidak valid.' }),
	deadline: optionalDateField,
});

export const createProjectSchema = projectFieldsSchema.extend({
	client_id: z.coerce.number().int().positive('Klien tidak valid.'),
});

export const updateProjectSchema = projectFieldsSchema.extend({
	id: z.coerce.number().int().positive('ID project tidak valid.'),
	client_id: z.coerce.number().int().positive('Klien tidak valid.'),
});

export const deleteProjectSchema = z.object({
	id: z.coerce.number().int().positive('ID project tidak valid.'),
});

export type ProjectFields = z.infer<typeof projectFieldsSchema>;

export function toProjectRecord(input: ProjectFields) {
	return {
		nama: input.nama,
		total_harga: input.total_harga,
		status: input.status,
		deadline: input.deadline || null,
	};
}

export const createPaymentSchema = z.object({
	project_id: z.coerce.number().int().positive('Project tidak valid.'),
	jenis: z.enum(PAYMENT_TYPES, { message: 'Jenis pembayaran tidak valid.' }),
	jumlah: z.coerce
		.number()
		.int('Nominal harus bilangan bulat.')
		.positive('Nominal pembayaran harus lebih dari 0.')
		.max(2_000_000_000, 'Nominal terlalu besar.'),
	tanggal: requiredDateField,
	catatan: textField('Catatan', 1000),
});

export const deletePaymentSchema = z.object({
	id: z.coerce.number().int().positive('ID pembayaran tidak valid.'),
});

export type PaymentFields = z.infer<typeof createPaymentSchema>;

export function toPaymentRecord(input: PaymentFields) {
	return {
		project_id: input.project_id,
		jenis: input.jenis,
		jumlah: input.jumlah,
		tanggal: input.tanggal,
		catatan: input.catatan || null,
	};
}
