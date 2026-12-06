const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
	dateStyle: 'medium',
	timeStyle: 'short',
	timeZone: 'Asia/Jakarta',
});

const numberFormatter = new Intl.NumberFormat('id-ID');

const currencyFormatter = new Intl.NumberFormat('id-ID', {
	style: 'currency',
	currency: 'IDR',
	maximumFractionDigits: 0,
});

const longDateFormatter = new Intl.DateTimeFormat('id-ID', {
	day: 'numeric',
	month: 'long',
	year: 'numeric',
	timeZone: 'Asia/Jakarta',
});

export function formatDateTime(value: string | Date): string {
	const date = typeof value === 'string' ? new Date(value) : value;

	if (Number.isNaN(date.getTime())) {
		return '—';
	}

	return dateTimeFormatter.format(date);
}

export function formatNumber(value: number): string {
	return numberFormatter.format(value);
}

export function formatRupiah(value: number): string {
	return currencyFormatter.format(value);
}

export function formatDate(value: string): string {
	const date = new Date(`${value}T00:00:00+07:00`);

	if (Number.isNaN(date.getTime())) {
		return value;
	}

	return longDateFormatter.format(date);
}

export function todayInJakarta(): string {
	return new Intl.DateTimeFormat('en-CA', {
		timeZone: 'Asia/Jakarta',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
	}).format(new Date());
}

export function nowInJakartaInput(): string {
	const parts = new Intl.DateTimeFormat('en-CA', {
		timeZone: 'Asia/Jakarta',
		year: 'numeric',
		month: '2-digit',
		day: '2-digit',
		hour: '2-digit',
		minute: '2-digit',
		hourCycle: 'h23',
	}).formatToParts(new Date());

	const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';

	return `${get('year')}-${get('month')}-${get('day')}T${get('hour')}:${get('minute')}`;
}
