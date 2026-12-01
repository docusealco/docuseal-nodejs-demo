import { CheckIcon } from './icons'

const EVENT_STEPS = ['Details', 'Documents', 'Fields', 'Share']
const DOCUMENT_STEPS = ['Upload', 'Fields', 'Signers']
const JOIN_STEPS = ['Register', 'Sign', 'Done']

function Steps({ steps, current }: { steps: string[]; current: number }) {
	return (
		<ol className="flex items-center gap-1.5 text-sm sm:gap-3">
			{steps.flatMap((step, index) => [
				index > 0 && (
					<li
						key={`${step}-line`}
						className={`h-px w-2 sm:w-8 ${index <= current ? 'bg-black' : 'bg-neutral-300'}`}
					></li>
				),
				<li key={step} className={`flex items-center gap-1.5 sm:gap-2 ${index > current ? 'text-neutral-500' : ''}`}>
					{index < current ? (
						<span className="flex size-6 shrink-0 items-center sm:size-7 justify-center rounded-full bg-black text-xs text-white">
							<CheckIcon className="size-4" />
						</span>
					) : index === current ? (
						<span className="flex size-6 shrink-0 items-center sm:size-7 justify-center rounded-full bg-black text-xs font-medium text-white">
							{index + 1}
						</span>
					) : (
						<span className="flex size-6 shrink-0 items-center sm:size-7 justify-center rounded-full border border-neutral-500 text-xs">
							{index + 1}
						</span>
					)}
					<span className={index === current ? 'font-medium' : 'hidden sm:inline'}>{step}</span>
				</li>,
			])}
		</ol>
	)
}

export function EventSteps({ current }: { current: string }) {
	return <Steps steps={EVENT_STEPS} current={EVENT_STEPS.indexOf(current)} />
}

export function DocumentSteps({ current }: { current: string }) {
	return <Steps steps={DOCUMENT_STEPS} current={DOCUMENT_STEPS.indexOf(current)} />
}

export function JoinSteps({ current }: { current: string }) {
	return <Steps steps={JOIN_STEPS} current={JOIN_STEPS.indexOf(current)} />
}
