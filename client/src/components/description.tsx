import { Fragment } from 'react'

export function Description({ text }: { text: string }) {
	return text
		.replace(/\r\n?/g, '\n')
		.trim()
		.split(/\n{2,}/)
		.map((paragraph, index) => (
			<p key={index}>
				{paragraph.split('\n').map((line, lineIndex) => (
					<Fragment key={lineIndex}>
						{lineIndex > 0 && <br />}
						{line}
					</Fragment>
				))}
			</p>
		))
}
