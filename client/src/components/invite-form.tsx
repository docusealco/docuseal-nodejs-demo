import type { InviteFormState } from '../lib/forms'
import { Errors } from './errors'
import { PageForm, SubmitButton } from './form'
import { PencilIcon } from './icons'

const INPUT =
	'block w-full rounded-md border border-neutral-500 px-3.5 text-base placeholder:text-neutral-500 focus:border-black focus:ring-1 focus:ring-black focus:outline-none'

type Props = {
	state?: InviteFormState
	roles: string[]
	message: { subject: string; body: string }
}

export function InviteForm({ state, roles, message }: Props) {
	const { errors, values } = state ?? { errors: [] }

	return (
		<PageForm intent="send" className="group space-y-4 rounded-xl border border-neutral-200 p-4 sm:p-6">
			<Errors messages={errors} />
			{roles.map((role, index) => (
				<div key={index} className={`space-y-4 ${index === 0 ? '' : 'border-t border-neutral-200 pt-4'}`}>
					<h2 className="text-lg font-semibold tracking-tight">{role}</h2>
					<input type="hidden" name="role" value={role} />
					<div>
						<label htmlFor={`name-${index}`} className="mb-1.5 block text-sm font-medium">
							Full name
						</label>
						<input
							type="text"
							name="name"
							id={`name-${index}`}
							required
							defaultValue={values?.signers[index]?.name}
							className={`${INPUT} h-11`}
						/>
					</div>
					<div>
						<label htmlFor={`email-${index}`} className="mb-1.5 block text-sm font-medium">
							Email (optional)
						</label>
						<input
							type="email"
							name="email"
							id={`email-${index}`}
							defaultValue={values?.signers[index]?.email}
							className={`${INPUT} h-11`}
						/>
					</div>
				</div>
			))}
			<input type="checkbox" id="edit-message" className="peer sr-only" />
			<div className="hidden space-y-4 border-t border-neutral-200 pt-4 peer-checked:block group-has-[#send-email:not(:checked)]:hidden">
				<h2 className="text-lg font-semibold tracking-tight">Email message</h2>
				<p className="text-sm text-neutral-500">
					Sent to the signers who have an email. Keep <span className="font-mono">{'{{submitter.link}}'}</span> in the
					message: DocuSeal replaces it with the signing link.
				</p>
				<div>
					<label htmlFor="subject" className="mb-1.5 block text-sm font-medium">
						Subject
					</label>
					<input
						type="text"
						name="subject"
						id="subject"
						defaultValue={values?.subject ?? message.subject}
						className={`${INPUT} h-11`}
					/>
				</div>
				<div>
					<label htmlFor="body" className="mb-1.5 block text-sm font-medium">
						Message
					</label>
					<textarea
						name="body"
						id="body"
						rows={9}
						className={`${INPUT} py-2.5`}
						defaultValue={values?.body ?? message.body}
					/>
				</div>
			</div>
			<div className="flex items-center justify-between gap-4 border-t border-neutral-200 pt-4">
				<label className="inline-flex h-11 cursor-pointer items-center gap-3 text-base font-medium">
					<input
						type="checkbox"
						name="sendEmail"
						id="send-email"
						defaultChecked={values?.sendEmail}
						className="size-4 accent-black"
					/>
					Send email
				</label>
				<label
					htmlFor="edit-message"
					className="group-has-[#edit-message:checked]:hidden inline-flex h-11 cursor-pointer items-center gap-2 text-base font-medium text-neutral-500 hover:text-neutral-950 group-has-[#send-email:not(:checked)]:pointer-events-none group-has-[#send-email:not(:checked)]:opacity-40"
				>
					<PencilIcon className="size-4 shrink-0" />
					Edit message
				</label>
			</div>
			<SubmitButton className="group/button inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-md bg-black px-5 text-base font-medium text-white hover:bg-neutral-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black disabled:cursor-wait disabled:opacity-60">
				<span className="hidden size-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent group-disabled/button:inline-block"></span>
				<span className="group-has-[#send-email:not(:checked)]:hidden">Send document</span>
				<span className="hidden group-has-[#send-email:not(:checked)]:inline">Create document</span>
			</SubmitButton>
		</PageForm>
	)
}
