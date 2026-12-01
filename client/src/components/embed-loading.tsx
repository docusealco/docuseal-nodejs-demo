export function EmbedLoading() {
	return (
		<div className="absolute inset-0 z-10 flex items-center justify-center bg-white" role="status" aria-label="Loading">
			<span className="size-6 animate-spin rounded-full border-2 border-neutral-300 border-t-black"></span>
		</div>
	)
}
