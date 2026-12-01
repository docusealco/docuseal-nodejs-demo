const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'long', day: '2-digit', year: 'numeric', timeZone: 'UTC' })
const shortDateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: '2-digit', timeZone: 'UTC' })
const dateTimeFormat = new Intl.DateTimeFormat('en-US', {
	month: 'short',
	day: 'numeric',
	hour: 'numeric',
	minute: '2-digit',
	timeZone: 'UTC',
})
const listFormat = new Intl.ListFormat('en', { type: 'conjunction' })

export function formatDate(date: string) {
	return dateFormat.format(new Date(date))
}

export function formatShortDate(date: string) {
	return shortDateFormat.format(new Date(date))
}

export function formatDateTime(date: string) {
	return dateTimeFormat.format(new Date(date))
}

export function formatList(items: string[]) {
	return listFormat.format(items)
}

export function today() {
	return new Date().toISOString().slice(0, 10)
}

export function monthFromToday() {
	const date = new Date(today())
	const day = date.getUTCDate()

	date.setUTCDate(1)
	date.setUTCMonth(date.getUTCMonth() + 1)
	date.setUTCDate(Math.min(day, new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate()))

	return date.toISOString().slice(0, 10)
}
