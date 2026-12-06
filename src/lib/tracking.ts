import type { SupabaseClient } from '@supabase/supabase-js';

export const EVENT_NAMES = [
	'page_view',
	'cta_whatsapp_click',
	'package_select',
	'demo_click',
	'project_click',
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

export const EVENT_LABELS: Record<EventName, string> = {
	page_view: 'Kunjungan',
	cta_whatsapp_click: 'Klik WhatsApp',
	package_select: 'Pilih paket',
	demo_click: 'Klik demo',
	project_click: 'Klik proyek',
};

export type TrackingEvent = {
	id: number;
	name: EventName;
	path: string;
	referrer: string | null;
	utm_source: string | null;
	utm_medium: string | null;
	utm_campaign: string | null;
	meta: Record<string, unknown>;
	created_at: string;
};

export type Counts = Record<EventName, number>;

export type TopEntry = {
	label: string;
	count: number;
};

export type TrackingData = {
	today: Counts;
	last7: Counts;
	last30: Counts;
	recent: TrackingEvent[];
	utm: TopEntry[];
	referrers: TopEntry[];
};

const DAY_MS = 24 * 60 * 60 * 1000;
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
const FETCH_LIMIT = 5000;
const RECENT_LIMIT = 50;

export function createEmptyCounts(): Counts {
	return {
		page_view: 0,
		cta_whatsapp_click: 0,
		package_select: 0,
		demo_click: 0,
		project_click: 0,
	};
}

export function createEmptyTrackingData(): TrackingData {
	return {
		today: createEmptyCounts(),
		last7: createEmptyCounts(),
		last30: createEmptyCounts(),
		recent: [],
		utm: [],
		referrers: [],
	};
}

export function startOfJakartaDay(now = new Date()): Date {
	const shifted = new Date(now.getTime() + JAKARTA_OFFSET_MS);

	return new Date(
		Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()) -
			JAKARTA_OFFSET_MS,
	);
}

function toTopEntries(
	values: (string | null | undefined)[],
	fallback: string,
	limit = 5,
): TopEntry[] {
	const counts = new Map<string, number>();

	for (const value of values) {
		const label = value?.trim() || fallback;
		counts.set(label, (counts.get(label) ?? 0) + 1);
	}

	return [...counts.entries()]
		.sort((a, b) => b[1] - a[1])
		.slice(0, limit)
		.map(([label, count]) => ({ label, count }));
}

function referrerHost(value: string | null): string | null {
	if (!value) {
		return null;
	}

	try {
		return new URL(value).hostname || value;
	} catch {
		return value;
	}
}

export function eventSourceLabel(event: TrackingEvent): string {
	if (event.utm_source) {
		return `utm: ${event.utm_source}`;
	}

	return referrerHost(event.referrer) ?? 'Langsung';
}

export function metaSummary(meta: Record<string, unknown>): string {
	const entries = Object.entries(meta).filter(
		([, value]) => value !== null && value !== undefined && value !== '',
	);

	if (entries.length === 0) {
		return '—';
	}

	return entries.map(([key, value]) => `${key}: ${String(value)}`).join(', ');
}

export async function getTrackingData(supabase: SupabaseClient): Promise<TrackingData> {
	const now = new Date();
	const since30 = new Date(now.getTime() - 30 * DAY_MS);
	const since7 = new Date(now.getTime() - 7 * DAY_MS);
	const todayStart = startOfJakartaDay(now);

	const { data, error } = await supabase
		.from('events')
		.select(
			'id, name, path, referrer, utm_source, utm_medium, utm_campaign, meta, created_at',
		)
		.gte('created_at', since30.toISOString())
		.order('created_at', { ascending: false })
		.limit(FETCH_LIMIT);

	if (error) {
		throw new Error(error.message);
	}

	const rows = (data ?? []) as unknown as TrackingEvent[];
	const today = createEmptyCounts();
	const last7 = createEmptyCounts();
	const last30 = createEmptyCounts();

	for (const row of rows) {
		if (!EVENT_NAMES.includes(row.name)) {
			continue;
		}

		const createdAt = new Date(row.created_at).getTime();

		last30[row.name] += 1;

		if (createdAt >= since7.getTime()) {
			last7[row.name] += 1;
		}

		if (createdAt >= todayStart.getTime()) {
			today[row.name] += 1;
		}
	}

	return {
		today,
		last7,
		last30,
		recent: rows.slice(0, RECENT_LIMIT),
		utm: toTopEntries(
			rows.map((row) => row.utm_source),
			'Tidak ada',
		),
		referrers: toTopEntries(
			rows.map((row) => referrerHost(row.referrer)),
			'Langsung',
		),
	};
}
