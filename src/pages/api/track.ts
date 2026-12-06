import type { APIRoute } from 'astro';
import { z } from 'astro/zod';
import { createSupabaseServerClient } from '../../lib/supabase';

const MAX_BODY_BYTES = 8 * 1024;
const RATE_LIMIT_MAX = 60;
const RATE_LIMIT_WINDOW_MS = 60_000;

const baseFields = {
	path: z.string().trim().min(1).max(512),
	referrer: z.string().trim().max(2048).optional(),
	utm_source: z.string().trim().max(200).optional(),
	utm_medium: z.string().trim().max(200).optional(),
	utm_campaign: z.string().trim().max(200).optional(),
};

const eventSchema = z.discriminatedUnion('name', [
	z
		.object({
			name: z.literal('page_view'),
			...baseFields,
			meta: z.object({}).strict().optional(),
		})
		.strict(),
	z
		.object({
			name: z.literal('cta_whatsapp_click'),
			...baseFields,
			meta: z.object({ lokasi: z.string().trim().min(1).max(50) }).strict(),
		})
		.strict(),
	z
		.object({
			name: z.literal('package_select'),
			...baseFields,
			meta: z
				.object({
					paket: z.enum(['starter', 'professional', 'business']),
					harga: z.number().int().nonnegative().optional(),
				})
				.strict(),
		})
		.strict(),
	z
		.object({
			name: z.literal('demo_click'),
			...baseFields,
			meta: z.object({ proyek: z.string().trim().min(1).max(80) }).strict(),
		})
		.strict(),
	z
		.object({
			name: z.literal('project_click'),
			...baseFields,
			meta: z.object({ proyek: z.string().trim().min(1).max(80) }).strict(),
		})
		.strict(),
]);

const buckets = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
	const now = Date.now();

	if (buckets.size > 10_000) {
		for (const [key, bucket] of buckets) {
			if (bucket.resetAt <= now) {
				buckets.delete(key);
			}
		}
	}

	const bucket = buckets.get(ip);

	if (!bucket || bucket.resetAt <= now) {
		buckets.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
		return false;
	}

	if (bucket.count >= RATE_LIMIT_MAX) {
		return true;
	}

	bucket.count += 1;
	return false;
}

function emptyToNull(value: string | undefined): string | null {
	const trimmed = value?.trim();
	return trimmed ? trimmed : null;
}

function emptyResponse(status: number, extraHeaders?: HeadersInit): Response {
	const headers = new Headers(extraHeaders);
	headers.set('Cache-Control', 'no-store');

	return new Response(null, { status, headers });
}

export const POST: APIRoute = async ({ request, cookies, clientAddress }) => {
	if (isRateLimited(clientAddress || 'unknown')) {
		return emptyResponse(429, { 'Retry-After': '60' });
	}

	const contentType = request.headers.get('content-type') ?? '';

	if (!contentType.includes('application/json') && !contentType.includes('text/plain')) {
		return emptyResponse(415);
	}

	const rawBody = await request.text();

	if (new TextEncoder().encode(rawBody).length > MAX_BODY_BYTES) {
		return emptyResponse(413);
	}

	let json: unknown;

	try {
		json = JSON.parse(rawBody);
	} catch {
		return emptyResponse(400);
	}

	const parsed = eventSchema.safeParse(json);

	if (!parsed.success) {
		return emptyResponse(400);
	}

	const event = parsed.data;
	const supabase = createSupabaseServerClient({ cookies, request });

	const { error } = await supabase.from('events').insert({
		name: event.name,
		path: event.path,
		referrer: emptyToNull(event.referrer),
		utm_source: emptyToNull(event.utm_source),
		utm_medium: emptyToNull(event.utm_medium),
		utm_campaign: emptyToNull(event.utm_campaign),
		meta: event.meta ?? {},
	});

	if (error) {
		return emptyResponse(500);
	}

	return emptyResponse(204);
};

export const ALL: APIRoute = () => emptyResponse(405, { Allow: 'POST' });
