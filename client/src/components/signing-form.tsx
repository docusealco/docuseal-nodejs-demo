import { useState } from 'react'
import { DocusealForm } from '@docuseal/react'
import { EmbedLoading } from './embed-loading'

type Props = {
	src: string
	host: string
	customCss: string
	logo: string
	className: string
	token?: string
	preview?: boolean
	dryRun?: boolean
	role?: string
	email?: string
	completedRedirectUrl?: string
}

export function SigningForm({
	src,
	host,
	customCss,
	logo,
	className,
	token,
	preview = false,
	dryRun = false,
	role,
	email,
	completedRedirectUrl,
}: Props) {
	const [loading, setLoading] = useState(true)

	return (
		<>
			{loading && <EmbedLoading />}
			<DocusealForm
				className={className}
				host={host}
				src={src}
				token={token}
				email={email}
				role={role}
				completedRedirectUrl={completedRedirectUrl}
				preview={preview}
				dryRun={dryRun}
				logo={logo}
				fields={[]}
				values={{}}
				metadata={{}}
				readonlyFields={[]}
				withTitle={false}
				withFieldNames={true}
				withFieldPlaceholder={false}
				withDownloadButton={true}
				withCompleteButton={false}
				withSendCopyButton={true}
				withDecline={false}
				sendCopyEmail={false}
				allowToResubmit={true}
				allowTypedSignature={true}
				reuseSignature={true}
				rememberSignature={false}
				autoscrollFields={true}
				orderAsOnPage={false}
				goToLast={true}
				skipFields={false}
				onlyRequiredFields={false}
				minimize={false}
				backgroundColor="#ffffff"
				customCss={customCss}
				onLoad={() => setLoading(false)}
				onError={() => setLoading(false)}
			/>
		</>
	)
}
