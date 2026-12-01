import type { InputHTMLAttributes } from 'react'

export function Input(props: Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>) {
	return (
		<input
			className="block h-11 w-full rounded-md border border-neutral-500 px-3.5 text-base placeholder:text-neutral-500 focus:border-black focus:ring-1 focus:ring-black focus:outline-none"
			{...props}
		/>
	)
}
