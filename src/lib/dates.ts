export function today() {
	return new Date(new Date().toISOString().slice(0, 10))
}

export function addMonths(date: Date, months: number) {
	const result = new Date(date)
	const day = result.getUTCDate()

	result.setUTCDate(1)
	result.setUTCMonth(result.getUTCMonth() + months)
	result.setUTCDate(
		Math.min(day, new Date(Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)).getUTCDate()),
	)

	return result
}
