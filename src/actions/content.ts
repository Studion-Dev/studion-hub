import { ActionError, defineAction } from 'astro:actions';
import { z } from 'astro/zod';
import type { PackageId } from '../config/landing';
import { requireUser } from '../lib/auth';
import { getLandingContent } from '../lib/content';
import { createSupabaseServerClient } from '../lib/supabase';

const featuresField = z.preprocess(
	(value) => value ?? '',
	z
		.string()
		.max(4000)
		.transform((value) =>
			value
				.split(/\r?\n/)
				.map((line) => line.trim())
				.filter(Boolean),
		)
		.pipe(z.array(z.string().trim().min(1).max(140)).min(1).max(20)),
);

const excludedFeaturesField = z.preprocess(
	(value) => value ?? '',
	z
		.string()
		.max(4000)
		.transform((value) =>
			value
				.split(/\r?\n/)
				.map((line) => line.trim())
				.filter(Boolean),
		)
		.pipe(z.array(z.string().trim().min(1).max(140)).max(20)),
);

const dateField = z.preprocess(
	(value) => value ?? '',
	z
		.string()
		.regex(/^$|^\d{4}-\d{2}-\d{2}$/)
		.refine((value) => !value || !Number.isNaN(new Date(`${value}T00:00:00+07:00`).getTime()), {
			message: 'Tanggal tidak valid.',
		}),
);

const priceField = z.coerce.number().int().min(0).max(999_999_999_999);

const updatePackagesInput = z
	.object({
		slots_total: z.coerce.number().int().min(0).max(999),
		slots_taken: z.coerce.number().int().min(0).max(999),
		slots_label: z.preprocess(
			(value) => value ?? '',
			z.string().trim().min(1).max(80),
		),
		slots_ends_at: dateField,
		highlighted_package: z.enum(['starter', 'professional', 'premium']),
		highlighted_badge: z.preprocess(
			(value) => value ?? '',
			z.string().trim().max(30),
		),
		starter_price: priceField,
		starter_normal_price: priceField,
		starter_features: featuresField,
		starter_excluded_features: excludedFeaturesField,
		professional_price: priceField,
		professional_normal_price: priceField,
		professional_features: featuresField,
		professional_excluded_features: excludedFeaturesField,
		premium_price: priceField,
		premium_normal_price: priceField,
		premium_features: featuresField,
		premium_excluded_features: excludedFeaturesField,
	})
	.superRefine((data, ctx) => {
		if (data.slots_taken > data.slots_total) {
			ctx.addIssue({
				code: 'custom',
				path: ['slots_taken'],
				message: 'Kuota terisi tidak boleh melebihi total kuota.',
			});
		}

		for (const id of ['starter', 'professional', 'premium'] as const) {
			if (data[`${id}_normal_price`] < data[`${id}_price`]) {
				ctx.addIssue({
					code: 'custom',
					path: [`${id}_normal_price`],
					message: 'Harga normal tidak boleh lebih rendah dari harga promo.',
				});
			}
		}
	});

type PackageEdit = {
	price: number;
	normalPrice: number;
	features: string[];
	excludedFeatures: string[];
};

export const content = {
	updatePackages: defineAction({
		accept: 'form',
		input: updatePackagesInput,
		handler: async (input, context) => {
			await requireUser({
				cookies: context.cookies,
				request: context.request,
			});

			const current = await getLandingContent(context.cookies, context.request);
			const edits: Record<PackageId, PackageEdit> = {
				starter: {
					price: input.starter_price,
					normalPrice: input.starter_normal_price,
					features: input.starter_features,
					excludedFeatures: input.starter_excluded_features,
				},
				professional: {
					price: input.professional_price,
					normalPrice: input.professional_normal_price,
					features: input.professional_features,
					excludedFeatures: input.professional_excluded_features,
				},
				premium: {
					price: input.premium_price,
					normalPrice: input.premium_normal_price,
					features: input.premium_features,
					excludedFeatures: input.premium_excluded_features,
				},
			};

			const updatedPackages = {
				...current.packages,
				slots: {
					total: input.slots_total,
					taken: input.slots_taken,
					label: input.slots_label,
					endsAt: input.slots_ends_at,
				},
				items: current.packages.items.map((item) => {
					const isFeatured = item.id === input.highlighted_package;

					return {
						...item,
						...edits[item.id],
						highlighted: isFeatured,
						badge: isFeatured ? input.highlighted_badge : '',
					};
				}),
			};

			const supabase = createSupabaseServerClient({
				cookies: context.cookies,
				request: context.request,
			});

			const { error } = await supabase.from('site_content').upsert(
				{
					key: 'packages',
					value: updatedPackages,
				},
				{ onConflict: 'key' },
			);

			if (error) {
				throw new ActionError({
					code: 'INTERNAL_SERVER_ERROR',
					message: 'Gagal menyimpan konten paket. Silakan coba lagi.',
				});
			}

			return { saved: true };
		},
	}),
};
