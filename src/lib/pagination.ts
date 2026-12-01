const PAGE_SIZE = 10

export async function paginate<Row>(page: number, query: (range: { skip: number; take: number }) => Promise<Row[]>) {
	const rows = await query({ skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE + 1 })

	return { rows: rows.slice(0, PAGE_SIZE), page, hasNextPage: rows.length > PAGE_SIZE }
}
