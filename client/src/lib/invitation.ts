export function defaultInvitation(templateName: string, accountName: string) {
	return {
		subject: `Please sign ${templateName}`,
		body: [
			'Hi there,',
			'',
			`${accountName} invites you to sign "${templateName}".`,
			'',
			'[Review and sign]({{submitter.link}})',
			'',
			'Please reply to this email if you did not expect this.',
			'',
			'Thanks,',
			accountName,
			'',
		].join('\n'),
	}
}
