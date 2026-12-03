import { z } from 'zod';

export const CONTACT_SUBJECT_OPTIONS = [
	'Order Support',
	'Product & Tone Advice',
	'Shipping & Returns',
	'Warranty & Repairs',
	'General Inquiry',
] as const;

export const contactFormSchema = z.object({
	name: z
		.string()
		.trim()
		.min(2, 'Please enter your full name (at least 2 characters).')
		.max(100, 'Name must be 100 characters or fewer.'),
	email: z
		.string()
		.trim()
		.email('Please enter a valid email address.'),
	subject: z
		.string()
		.trim()
		.min(2, 'Please select or enter a subject.'),
	orderNumber: z
		.string()
		.trim()
		.max(40, 'Order number must be 40 characters or fewer.')
		.optional()
		.or(z.literal('')),
	message: z
		.string()
		.trim()
		.min(10, 'Please include at least 10 characters in your message.')
		.max(2000, 'Message must be 2000 characters or fewer.'),
});

export type ContactFormValues = z.infer<typeof contactFormSchema>;

export function buildContactMailtoUrl(
	recipientEmail: string,
	values: ContactFormValues,
): string {
	const safeRecipient = recipientEmail.trim() || 'support@armoniq.com';
	const subjectLine = values.orderNumber?.trim()
		? `[${values.subject}] Order #${values.orderNumber.trim()} - ${values.name}`
		: `[${values.subject}] Inquiry from ${values.name}`;

	const bodyLines = [
		`Name: ${values.name}`,
		`Email: ${values.email}`,
		...(values.orderNumber?.trim()
			? [`Order Number: ${values.orderNumber.trim()}`]
			: []),
		'',
		values.message,
	];

	const params = new URLSearchParams({
		subject: subjectLine,
		body: bodyLines.join('\n'),
	});

	return `mailto:${encodeURIComponent(safeRecipient)}?${params.toString()}`;
}
