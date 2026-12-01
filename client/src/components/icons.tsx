import type { ReactNode } from 'react'

type IconProps = { className?: string }

function Icon({ className = '', children }: IconProps & { children: ReactNode }) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
			className={className}
			width="44"
			height="44"
			viewBox="0 0 24 24"
			strokeWidth="1.5"
			stroke="currentColor"
			fill="none"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			{children}
		</svg>
	)
}

export function ArchiveIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M3 4m0 2a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v0a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2z" />
			<path d="M5 8v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-10" />
			<path d="M10 12l4 0" />
		</Icon>
	)
}

export function ArrowLeftIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M5 12l14 0" />
			<path d="M5 12l6 6" />
			<path d="M5 12l6 -6" />
		</Icon>
	)
}

export function ArrowRightIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M5 12l14 0" />
			<path d="M15 16l4 -4" />
			<path d="M15 8l4 4" />
		</Icon>
	)
}

export function CalendarEventIcon({ className = '' }: IconProps) {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			aria-hidden="true"
			className={className}
			width="44"
			height="44"
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
		>
			<path d="M4 5m0 2a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2z" />
			<path d="M16 3l0 4" />
			<path d="M8 3l0 4" />
			<path d="M4 11l16 0" />
			<path d="M8 15h2v2h-2z" />
		</svg>
	)
}

export function CheckIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M5 12l5 5l10 -10" />
		</Icon>
	)
}

export function ChevronDownIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M6 9l6 6l6 -6" />
		</Icon>
	)
}

export function CopyIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M8 8m0 2a2 2 0 0 1 2 -2h8a2 2 0 0 1 2 2v8a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2z" />
			<path d="M16 8v-2a2 2 0 0 0 -2 -2h-8a2 2 0 0 0 -2 2v8a2 2 0 0 0 2 2h2" />
		</Icon>
	)
}

export function DownloadIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />
			<path d="M7 11l5 5l5 -5" />
			<path d="M12 4l0 12" />
		</Icon>
	)
}

export function ExternalLinkIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M12 6h-6a2 2 0 0 0 -2 2v10a2 2 0 0 0 2 2h10a2 2 0 0 0 2 -2v-6" />
			<path d="M11 13l9 -9" />
			<path d="M15 4h5v5" />
		</Icon>
	)
}

export function EyeIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0" />
			<path d="M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6" />
		</Icon>
	)
}

export function LogoutIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" />
			<path d="M9 12h12l-3 -3" />
			<path d="M18 15l3 -3" />
		</Icon>
	)
}

export function PencilIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M4 20h4l10.5 -10.5a1.5 1.5 0 0 0 -4 -4l-10.5 10.5v4" />
			<path d="M13.5 6.5l4 4" />
		</Icon>
	)
}

export function PlusIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<line x1="12" y1="5" x2="12" y2="19" />
			<line x1="5" y1="12" x2="19" y2="12" />
		</Icon>
	)
}

export function UploadIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />
			<path d="M7 9l5 -5l5 5" />
			<path d="M12 4l0 12" />
		</Icon>
	)
}

export function UsersIcon(props: IconProps) {
	return (
		<Icon {...props}>
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />
			<path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" />
			<path d="M16 3.13a4 4 0 0 1 0 7.75" />
			<path d="M21 21v-2a4 4 0 0 0 -3 -3.85" />
		</Icon>
	)
}
