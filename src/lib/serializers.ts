import type { Account, Prisma, Submitter, Template } from '../generated/prisma/client.js'
import { documentStatus, isRegistrationOpen, submitterStatus } from './status.js'

export const eventInclude = {
	template: true,
	_count: { select: { attendees: true } },
	attendees: { where: { submitter: { completedAt: { not: null } } }, select: { id: true } },
} satisfies Prisma.EventInclude

export const attendeeInclude = {
	submitter: true,
	document: { include: { submission: { include: { submitters: true } } } },
} satisfies Prisma.AttendeeInclude

export const documentInclude = {
	template: true,
	attendee: { include: { event: true } },
	submission: { include: { submitters: { orderBy: { id: 'asc' } } } },
} satisfies Prisma.DocumentInclude

export const submitterInclude = {
	submission: { include: { template: true, account: true } },
	attendee: { include: { event: true } },
} satisfies Prisma.SubmitterInclude

export type EventRow = Prisma.EventGetPayload<{ include: typeof eventInclude }>
type AttendeeRow = Prisma.AttendeeGetPayload<{ include: typeof attendeeInclude }>
export type DocumentRow = Prisma.DocumentGetPayload<{ include: typeof documentInclude }>
type SubmitterRow = Prisma.SubmitterGetPayload<{ include: typeof submitterInclude }>

function toDate(date: Date) {
	return date.toISOString().slice(0, 10)
}

export function serializeAccount(account: Account) {
	return { id: account.id, name: account.name, email: account.email }
}

export function serializeTemplate(template: Template, roles = template.roles) {
	return {
		id: template.id,
		name: template.name,
		slug: template.slug,
		roles,
		reusable: template.reusable,
		archivedAt: template.archivedAt,
		createdAt: template.createdAt,
	}
}

export function serializeEvent(event: EventRow) {
	return {
		id: event.id,
		slug: event.slug,
		name: event.name,
		kind: event.kind,
		startsOn: toDate(event.startsOn),
		description: event.description,
		registrationOpen: isRegistrationOpen(event),
		template: event.template && { id: event.template.id, name: event.template.name },
		attendeesCount: event._count.attendees,
		signedCount: event.attendees.length,
		archivedAt: event.archivedAt,
		createdAt: event.createdAt,
	}
}

export function serializeAttendee(attendee: AttendeeRow) {
	return {
		id: attendee.id,
		name: attendee.name,
		email: attendee.email,
		status: attendee.document ? documentStatus(attendee.document) : submitterStatus(attendee.submitter),
		signedAt: attendee.submitter.completedAt,
		signingSlug: attendee.submitter.slug,
		documentId: attendee.document?.id ?? null,
		documentArchived: Boolean(attendee.document?.archivedAt),
		createdAt: attendee.createdAt,
	}
}

export function serializeSigner(submitter: Submitter) {
	return {
		name: submitter.name,
		email: submitter.email,
		role: submitter.role,
		status: submitterStatus(submitter),
		signingSlug: submitter.slug,
		completedAt: submitter.completedAt,
	}
}

export function serializeDocument(document: DocumentRow, roles = document.template.roles) {
	const event = document.attendee?.event

	return {
		id: document.id,
		status: documentStatus(document),
		template: serializeTemplate(document.template, roles),
		event: event ? { id: event.id, name: event.name } : null,
		signers: document.submission?.submitters.map(serializeSigner) ?? [],
		completedAt: document.submission?.completedAt ?? null,
		archivedAt: document.archivedAt,
		createdAt: document.createdAt,
	}
}

export function serializePublicSubmitter(submitter: SubmitterRow) {
	const event = submitter.attendee?.event

	return {
		slug: submitter.slug,
		name: submitter.name,
		email: submitter.email,
		status: submitterStatus(submitter),
		completedAt: submitter.completedAt,
		documentName: submitter.submission.template.name,
		organizerName: submitter.submission.account.name,
		event: event ? { slug: event.slug, name: event.name, kind: event.kind, startsOn: toDate(event.startsOn) } : null,
	}
}
