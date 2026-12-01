import { today } from './dates.js'

export type Status = 'draft' | 'expired' | 'declined' | 'awaiting' | 'opened' | 'started' | 'completed'

type SubmitterTimes = {
	completedAt: Date | null
	declinedAt: Date | null
	startedAt: Date | null
	openedAt: Date | null
}

type SubmissionState = {
	completedAt: Date | null
	expiredAt: Date | null
	submitters: SubmitterTimes[]
}

const SUBMISSION_ORDER: Status[] = ['declined', 'awaiting', 'opened', 'started', 'completed']

export function submitterStatus(submitter: SubmitterTimes): Status {
	if (submitter.completedAt) return 'completed'
	if (submitter.declinedAt) return 'declined'
	if (submitter.startedAt) return 'started'
	if (submitter.openedAt) return 'opened'

	return 'awaiting'
}

function submissionStatus(submission: SubmissionState): Status {
	if (submission.expiredAt && !submission.completedAt) return 'expired'

	const statuses = submission.submitters.map(submitterStatus)

	return SUBMISSION_ORDER.find((status) => statuses.includes(status)) ?? 'awaiting'
}

export function documentStatus(document: { submission: SubmissionState | null }): Status {
	return document.submission ? submissionStatus(document.submission) : 'draft'
}

export function isRegistrationOpen(event: { templateId: number | null; archivedAt: Date | null; startsOn: Date }) {
	return event.templateId !== null && !event.archivedAt && event.startsOn >= today()
}
