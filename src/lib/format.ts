const dateTimeFormatter = new Intl.DateTimeFormat('id-ID', {
	dateStyle: 'medium',
	timeStyle: 'short',
	timeZone: 'Asia/Jakarta',
});

const numberFormatter = new Intl.NumberFormat('id-ID');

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
