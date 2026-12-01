import { type Flash, useFlash } from '../lib/flash'

function FlashMessage({ flash }: { flash: Flash }) {
	return flash.type === 'error' ? (
		<p className="border-b border-red-200 bg-red-50 px-4 py-3 text-center text-sm font-medium text-red-700 sm:px-6">
			{flash.message}
		</p>
	) : (
		<p className="border-b border-neutral-200 bg-neutral-50 px-4 py-3 text-center text-sm font-medium sm:px-6">
			{flash.message}
		</p>
	)
}

export function Notices({ configured }: { configured: boolean }) {
	const flash = useFlash()

	return (
		<>
			{!configured && (
				<p className="border-b border-neutral-200 bg-neutral-50 px-4 py-3 text-center text-sm sm:px-6">
					DocuSeal is not connected, so documents and signing are unavailable. Set{' '}
					<span className="font-mono">DOCUSEAL_API_KEY</span> and <span className="font-mono">DOCUSEAL_USER_EMAIL</span>{' '}
					in <span className="font-mono">.env</span> and restart the server.
				</p>
			)}
			{flash && <FlashMessage flash={flash} />}
		</>
	)
}
