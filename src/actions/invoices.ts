import { ActionError, defineAction } from 'astro:actions';
import { requireUser } from '../lib/auth';
import {
	createInvoiceSchema,
	generateInvoiceNumber,
	getInvoiceStatus,
	type InvoiceItem,
} from '../lib/invoices';
import { createSupabaseServerClient } from '../lib/supabase';

export const invoices = {
	create: defineAction({
		accept: 'form',
		input: createInvoiceSchema,
		handler: async ({ project_id, tanggal, catatan }, context) => {
			await requireUser({
				cookies: context.cookies,
				request: context.request,
			});

			const supabase = createSupabaseServerClient({
				cookies: context.cookies,
				request: context.request,
			});

			const { data: project, error: projectError } = await supabase
				.from('projects')
				.select('id, nama, total_harga')
				.eq('id', project_id)
				.maybeSingle();

			const projectRow = project as unknown as {
				id: number;
				nama: string;
				total_harga: number;
			} | null;

			if (projectError || !projectRow) {
				throw new ActionError({
					code: 'NOT_FOUND',
					message: 'Project tidak ditemukan.',
				});
			}

			const { data: existingInvoice, error: existingError } = await supabase
				.from('invoices')
				.select('id')
				.eq('project_id', project_id)
				.maybeSingle();

			if (existingError) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal memeriksa invoice project.',
				});
			}

			if (existingInvoice) {
				throw new ActionError({
					code: 'BAD_REQUEST',
					message: 'Project ini sudah memiliki invoice.',
				});
			}

			const { data: paymentData, error: paymentError } = await supabase
				.from('payments')
				.select('jumlah')
				.eq('project_id', project_id);

			if (paymentError) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal menghitung pembayaran project.',
				});
			}

			const paid = ((paymentData ?? []) as { jumlah: number }[]).reduce(
				(sum, payment) => sum + payment.jumlah,
				0,
			);
			const items: InvoiceItem[] = [
				{
					nama: projectRow.nama,
					qty: 1,
					harga: projectRow.total_harga,
				},
			];
			const status = getInvoiceStatus(projectRow.total_harga, paid);

			let lastError: { code?: string; message: string } | null = null;

			for (let attempt = 0; attempt < 3; attempt += 1) {
				const nomor = await generateInvoiceNumber(supabase);
				const { data: invoice, error: invoiceError } = await supabase
					.from('invoices')
					.insert({
						project_id,
						nomor,
						tanggal,
						status,
						items,
						catatan: catatan || null,
					})
					.select('id')
					.single();

				if (!invoiceError && invoice) {
					return { id: Number(invoice.id) };
				}

				lastError = invoiceError;

				if (invoiceError?.code !== '23505') {
					break;
				}
			}

			throw new ActionError({
				code: 'INTERNAL_SERVER_ERROR',
				message:
					lastError?.code === '23505'
						? 'Nomor invoice bentrok. Coba simpan lagi.'
						: 'Gagal membuat invoice. Silakan coba lagi.',
			});
		},
	}),
};
