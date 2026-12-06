import type { SupabaseClient } from '@supabase/supabase-js';
import { z } from 'astro/zod';

export const INVOICE_STATUSES = ['unpaid', 'partial', 'paid'] as const;

export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export const INVOICE_STATUS_LABELS: Record<InvoiceStatus, string> = {
	unpaid: 'Belum bayar',
	partial: 'Sebagian',
	paid: 'Lunas',
};

export type InvoiceItem = {
	nama: string;
	qty: number;
	harga: number;
};

export type Invoice = {
	id: number;
	project_id: number;
	nomor: string;
	tanggal: string;
	status: InvoiceStatus;
	items: InvoiceItem[];
	catatan: string | null;
	created_at: string;
};

export type InvoiceWithProject = Invoice & {
	projects: {
		nama: string;
		client_id: number;
		clients: { nama: string } | null;
	} | null;
};

const dateField = z.preprocess(
	(value) => value ?? '',
	z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal wajib diisi.')
		.refine((value) => !Number.isNaN(new Date(`${value}T00:00:00+07:00`).getTime()), {
			message: 'Tanggal tidak valid.',
		}),
);

export const createInvoiceSchema = z.object({
	project_id: z.coerce.number().int().positive('Project tidak valid.'),
	tanggal: dateField,
	catatan: z.preprocess(
		(value) => value ?? '',
		z.string().trim().max(1000, 'Catatan maksimal 1000 karakter.'),
	),
});

export type InvoiceFields = z.infer<typeof createInvoiceSchema>;

export function invoiceTotal(items: InvoiceItem[]): number {
	return items.reduce((total, item) => total + item.qty * item.harga, 0);
}

export function getInvoiceStatus(total: number, paid: number): InvoiceStatus {
	if (total > 0 && paid >= total) {
		return 'paid';
	}

	if (paid > 0) {
		return 'partial';
	}

	return 'unpaid';
}

export function getInvoiceMonthJakarta(now = new Date()): string {
	const today = new Intl.DateTimeFormat('en-CA', {
		timeZone: 'Asia/Jakarta',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
	}).format(now);

	return today.slice(0, 7).replace('-', '');
}

export async function generateInvoiceNumber(supabase: SupabaseClient): Promise<string> {
	const month = getInvoiceMonthJakarta();
	const { data } = await supabase
		.from('invoices')
		.select('nomor')
		.like('nomor', `INV-${month}-%`)
		.order('nomor', { ascending: false })
		.limit(1)
		.maybeSingle();

	const lastNumber = (data as unknown as { nomor: string } | null)?.nomor ?? '';
	const lastSequence = lastNumber ? Number(lastNumber.split('-')[2] ?? 0) : 0;
	const nextSequence = Number.isFinite(lastSequence) ? lastSequence + 1 : 1;

	return `INV-${month}-${String(nextSequence).padStart(3, '0')}`;
}

export async function syncInvoiceStatus(
	supabase: SupabaseClient,
	projectId: number,
): Promise<void> {
	try {
		const { data: invoice, error: invoiceError } = await supabase
			.from('invoices')
			.select('id, items')
			.eq('project_id', projectId)
			.maybeSingle();

		if (invoiceError || !invoice) {
			return;
		}

		const invoiceRow = invoice as unknown as { id: number; items: InvoiceItem[] };
		const total = invoiceTotal(invoiceRow.items);

		const { data: payments, error: paymentError } = await supabase
			.from('payments')
			.select('jumlah')
			.eq('project_id', projectId);

		if (paymentError) {
			return;
		}

		const paid = ((payments ?? []) as { jumlah: number }[]).reduce(
			(sum, payment) => sum + payment.jumlah,
			0,
		);
		const status = getInvoiceStatus(total, paid);

		await supabase.from('invoices').update({ status }).eq('id', invoiceRow.id);
	} catch {
		// Invoice belum tentu sudah ada/migrasi sudah dijalankan.
	}
}
