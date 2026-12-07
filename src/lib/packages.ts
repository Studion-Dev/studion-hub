import type { LandingContent, PackageItem } from '../config/landing';

const DAY_MS = 24 * 60 * 60 * 1000;
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

export type SlotStatus = 'active' | 'quota_full' | 'deadline_passed' | 'not_open';

export type SlotState = {
	total: number;
	taken: number;
	remaining: number;
	active: boolean;
	progress: number;
	status: SlotStatus;
	deadlineAt: number | null;
	daysLeft: number | null;
};

function getDeadlineAt(endsAt: string): number | null {
	if (!endsAt) {
		return null;
	}

	const deadline = new Date(`${endsAt}T23:59:59.999+07:00`).getTime();
	return Number.isNaN(deadline) ? null : deadline;
}

function getJakartaDayKey(date: Date): number {
	const shifted = new Date(date.getTime() + JAKARTA_OFFSET_MS);

	return Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate());
}

function getDeadlineDayKey(endsAt: string): number | null {
	const parts = endsAt.split('-').map(Number);

	if (parts.length !== 3 || parts.some((part) => Number.isNaN(part))) {
		return null;
	}

	const [year, month, day] = parts;
	return Date.UTC(year, month - 1, day);
}

export function getSlotState(
	slots: LandingContent['packages']['slots'],
	now = new Date(),
): SlotState {
	const total = Math.max(0, Math.trunc(slots.total));
	const taken = Math.min(Math.max(0, Math.trunc(slots.taken)), total);
	const remaining = Math.max(total - taken, 0);
	const deadlineAt = getDeadlineAt(slots.endsAt);
	const deadlineDay = getDeadlineDayKey(slots.endsAt);
	const deadlinePassed = deadlineAt !== null && now.getTime() > deadlineAt;

	let status: SlotStatus = 'active';

	if (total === 0) {
		status = 'not_open';
	} else if (remaining === 0) {
		status = 'quota_full';
	} else if (deadlinePassed) {
		status = 'deadline_passed';
	}

	return {
		total,
		taken,
		remaining,
		active: status === 'active',
		progress: total > 0 ? Math.min(taken / total, 1) : 1,
		status,
		deadlineAt,
		daysLeft:
			deadlineDay === null
				? null
				: Math.max(0, Math.round((deadlineDay - getJakartaDayKey(now)) / DAY_MS)),
	};
}

export function getDisplayPrice(item: PackageItem, promoActive: boolean): number {
	if (promoActive) {
		return item.price;
	}

	return item.normalPrice > 0 ? item.normalPrice : item.price;
}

export type CountdownParts = {
	days: number;
	hours: number;
	minutes: number;
	seconds: number;
	expired: boolean;
};

export function getCountdownParts(deadlineAt: number, now = Date.now()): CountdownParts {
	const diff = Math.max(0, deadlineAt - now);
	const totalSeconds = Math.floor(diff / 1000);
	const days = Math.floor(totalSeconds / 86400);
	const hours = Math.floor((totalSeconds % 86400) / 3600);
	const minutes = Math.floor((totalSeconds % 3600) / 60);
	const seconds = totalSeconds % 60;

	return { days, hours, minutes, seconds, expired: diff <= 0 };
}
