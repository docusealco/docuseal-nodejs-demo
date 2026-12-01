export function Errors({ messages }: { messages: string[] }) {
	if (messages.length === 0) return null

	return (
		<ul className="space-y-1 rounded-md border border-black px-4 py-3 text-sm">
			{messages.map((message) => (
				<li key={message}>{message}</li>
			))}
		</ul>
	)
}
