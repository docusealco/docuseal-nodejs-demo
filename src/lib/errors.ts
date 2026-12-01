import createHttpError from 'http-errors'

export const SERVICE_ERROR = 'We could not reach the document service. Please try again.'

export function validationError(message: string, field?: string) {
	return createHttpError(422, message, field ? { errors: { [field]: [message] } } : {})
}

export function serviceError(message = SERVICE_ERROR) {
	return createHttpError(502, message, { expose: true })
}
