import type { AstroCookies } from 'astro';
import { z } from 'astro/zod';
import { defaultLandingContent, type LandingContent } from '../config/landing';
import { createSupabaseServerClient } from './supabase';

const seoSchema = z.object({
	title: z.string().trim().min(1).max(120),
	description: z.string().trim().min(1).max(300),
});

const whatsappSchema = z.object({
	number: z.string().regex(/^\d{8,15}$/),
	defaultMessage: z.string().trim().min(1).max(500),
});

const navSchema = z.object({
	portfolio: z.string().trim().min(1).max(40),
	services: z.string().trim().min(1).max(40),
	process: z.string().trim().min(1).max(40),
	pricing: z.string().trim().min(1).max(40),
	about: z.string().trim().min(1).max(40),
	contact: z.string().trim().min(1).max(40),
	cta: z.string().trim().min(1).max(40),
});

const heroSchema = z.object({
	title: z.string().trim().min(1).max(120),
	titleHighlight: z.string().trim().min(1).max(160),
	subtitle: z.string().trim().min(1).max(400),
	reassurance: z.string().trim().min(1).max(200),
	availability: z.string().trim().min(1).max(200),
	primaryCta: z.string().trim().min(1).max(40),
	secondaryCta: z.string().trim().min(1).max(40),
	chips: z.array(z.string().trim().min(1).max(40)).min(1).max(8),
});

const statsSchema = z.object({
	label: z.string().trim().min(1).max(60),
	title: z.string().trim().min(1).max(160),
	subtitle: z.string().trim().min(1).max(300),
	items: z
		.array(
			z.object({
				value: z.string().trim().min(1).max(12),
				label: z.string().trim().min(1).max(60),
			}),
		)
		.min(3)
		.max(3),
});

const projectSchema = z.object({
	id: z
		.string()
		.trim()
		.min(1)
		.max(40)
		.regex(/^[a-z0-9-]+$/),
	category: z.string().trim().min(1).max(40),
	name: z.string().trim().min(1).max(100),
	description: z.string().trim().min(1).max(400),
	problem: z.string().trim().min(1).max(120),
	solution: z.string().trim().min(1).max(120),
	message: z.string().trim().min(1).max(400),
});

const projectsSchema = z.object({
	label: z.string().trim().min(1).max(60),
	title: z.string().trim().min(1).max(120),
	subtitle: z.string().trim().min(1).max(300),
	ctaLabel: z.string().trim().min(1).max(60),
	cardLabel: z.string().trim().min(1).max(60),
	items: z.array(projectSchema).min(1).max(16),
});

const serviceSchema = z.object({
	title: z.string().trim().min(1).max(80),
	tag: z.string().trim().min(1).max(40),
	description: z.string().trim().min(1).max(300),
});

const servicesSchema = z.object({
	label: z.string().trim().min(1).max(60),
	title: z.string().trim().min(1).max(120),
	titleAccent: z.string().trim().min(1).max(120),
	subtitle: z.string().trim().min(1).max(300),
	items: z.array(serviceSchema).min(1).max(8),
	customTitle: z.string().trim().min(1).max(140),
	customText: z.string().trim().min(1).max(300),
	customCta: z.string().trim().min(1).max(60),
	customMessage: z.string().trim().min(1).max(400),
});

const processStepSchema = z.object({
	title: z.string().trim().min(1).max(80),
	tag: z.string().trim().min(1).max(40),
	description: z.string().trim().min(1).max(300),
});

const processSchema = z.object({
	label: z.string().trim().min(1).max(60),
	title: z.string().trim().min(1).max(120),
	titleAccent: z.string().trim().min(1).max(120),
	subtitle: z.string().trim().min(1).max(300),
	steps: z.array(processStepSchema).min(3).max(6),
});

const packageSchema = z.object({
	id: z.enum(['starter', 'professional', 'premium']),
	name: z.string().trim().min(1).max(40),
	kicker: z.string().trim().min(1).max(60),
	description: z.string().trim().min(1).max(300),
	price: z.number().int().nonnegative(),
	normalPrice: z.number().int().nonnegative(),
	badge: z.string().max(30),
	highlighted: z.boolean(),
	features: z.array(z.string().trim().min(1).max(140)).min(1).max(20),
	excludedFeatures: z
		.array(z.string().trim().min(1).max(140))
		.max(20)
		.optional(),
	ctaLabel: z.string().trim().min(1).max(40),
	message: z.string().trim().min(1).max(400),
});

const packagesSchema = z.object({
	label: z.string().trim().min(1).max(60),
	title: z.string().trim().min(1).max(120),
	subtitle: z.string().trim().min(1).max(300),
	priceNote: z.string().trim().min(1).max(40),
	note: z.string().trim().min(1).max(300),
	slots: z.object({
		total: z.number().int().nonnegative().max(999),
		taken: z.number().int().nonnegative().max(999),
		label: z.string().trim().min(1).max(80),
		endsAt: z
			.string()
			.regex(/^$|^\d{4}-\d{2}-\d{2}$/)
			.optional()
			.default(''),
	}),
	items: z.array(packageSchema).min(3).max(3),
	customTitle: z.string().trim().min(1).max(140),
	customText: z.string().trim().min(1).max(300),
	customCta: z.string().trim().min(1).max(60),
	customMessage: z.string().trim().min(1).max(400),
});

const aboutSchema = z.object({
	label: z.string().trim().min(1).max(60),
	title: z.string().trim().min(1).max(120),
	titleAccent: z.string().trim().min(1).max(120),
	lead: z.string().trim().min(1).max(400),
	cardTitle: z.string().trim().min(1).max(140),
	paragraphs: z.array(z.string().trim().min(1).max(600)).min(1).max(6),
	points: z
		.array(
			z.object({
				title: z.string().trim().min(1).max(80),
				description: z.string().trim().min(1).max(300),
			}),
		)
		.min(1)
		.max(4),
	statValue: z.string().trim().min(1).max(20),
	statLabel: z.string().trim().min(1).max(120),
	availability: z.string().trim().min(1).max(200),
});

const faqSchema = z.object({
	label: z.string().trim().min(1).max(60),
	title: z.string().trim().min(1).max(120),
	subtitle: z.string().trim().min(1).max(300),
	items: z
		.array(
			z.object({
				question: z.string().trim().min(1).max(200),
				answer: z.string().trim().min(1).max(600),
			}),
		)
		.min(1)
		.max(12),
});

const contactSchema = z.object({
	label: z.string().trim().min(1).max(60),
	title: z.string().trim().min(1).max(120),
	titleAccent: z.string().trim().min(1).max(120),
	text: z.string().trim().min(1).max(300),
	ctaLabel: z.string().trim().min(1).max(60),
	message: z.string().trim().min(1).max(400),
	whatsappDisplay: z.string().trim().min(1).max(40),
	instagramLabel: z.string().trim().min(1).max(60),
	instagramUrl: z.url(),
	facebookLabel: z.string().trim().min(1).max(60),
	facebookUrl: z.url(),
});

const footerSchema = z.object({
	tagline: z.string().trim().min(1).max(200),
	status: z.string().trim().min(1).max(60),
	note: z.string().trim().min(1).max(200),
});

function pick<T>(schema: z.ZodType<T>, value: unknown, fallback: T, key: string): T {
	const result = schema.safeParse(value);

	if (result.success) {
		return result.data;
	}

	if (import.meta.env.DEV && value !== undefined) {
		console.warn(`[content] site_content.${key} tidak valid; memakai fallback.`);
	}

	return fallback;
}

function getPackages(
	value: unknown,
	fallback: LandingContent['packages'],
): LandingContent['packages'] {
	const result = packagesSchema.safeParse(value);

	if (!result.success) {
		if (import.meta.env.DEV && value !== undefined) {
			console.warn('[content] site_content.packages tidak valid; memakai fallback.');
		}

		return fallback;
	}

	return {
		...result.data,
		slots: {
			...result.data.slots,
			label:
				result.data.slots.label === 'Slot harga promo'
					? 'Kuota harga promo'
					: result.data.slots.label,
		},
		items: result.data.items.map((item) => {
			const fallbackItem = fallback.items.find((candidate) => candidate.id === item.id);

			return {
				...item,
				excludedFeatures: item.excludedFeatures ?? fallbackItem?.excludedFeatures ?? [],
			};
		}),
	};
}

type ContentRow = {
	key: string;
	value: unknown;
};

export async function getLandingContent(
	cookies: AstroCookies,
	request: Request,
): Promise<LandingContent> {
	const fallback = defaultLandingContent;

	try {
		const supabase = createSupabaseServerClient({ cookies, request });
		const { data, error } = await supabase.from('site_content').select('key,value');

		if (error) {
			throw new Error(error.message);
		}

		const rows = new Map<string, unknown>();

		for (const row of (data ?? []) as unknown as ContentRow[]) {
			rows.set(row.key, row.value);
		}

		return {
			seo: pick(seoSchema, rows.get('seo'), fallback.seo, 'seo'),
			whatsapp: pick(whatsappSchema, rows.get('whatsapp'), fallback.whatsapp, 'whatsapp'),
			nav: pick(navSchema, rows.get('nav'), fallback.nav, 'nav'),
			hero: pick(heroSchema, rows.get('hero'), fallback.hero, 'hero'),
			stats: pick(statsSchema, rows.get('stats'), fallback.stats, 'stats'),
			projects: pick(projectsSchema, rows.get('projects'), fallback.projects, 'projects'),
			services: pick(servicesSchema, rows.get('services'), fallback.services, 'services'),
			process: pick(processSchema, rows.get('process'), fallback.process, 'process'),
			packages: getPackages(rows.get('packages'), fallback.packages),
			about: pick(aboutSchema, rows.get('about'), fallback.about, 'about'),
			faq: pick(faqSchema, rows.get('faq'), fallback.faq, 'faq'),
			contact: pick(contactSchema, rows.get('contact'), fallback.contact, 'contact'),
			footer: pick(footerSchema, rows.get('footer'), fallback.footer, 'footer'),
		};
	} catch {
		if (import.meta.env.DEV) {
			console.warn('[content] Gagal memuat site_content; memakai fallback.');
		}

		return fallback;
	}
}
