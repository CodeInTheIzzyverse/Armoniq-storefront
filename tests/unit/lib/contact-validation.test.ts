import { describe, expect, it } from 'vitest';
import {
	buildContactMailtoUrl,
	CONTACT_SUBJECT_OPTIONS,
	contactFormSchema,
} from '@/lib/contact-validation';

describe('contactFormSchema and buildContactMailtoUrl', () => {
	it('validates a complete contact inquiry', () => {
		const parsed = contactFormSchema.safeParse({
			name: 'Carlos Santana',
			email: 'carlos@armoniq.com',
			subject: CONTACT_SUBJECT_OPTIONS[0],
			orderNumber: 'ARM-2026-0042',
			message: 'Could you confirm the shipping date for my amplifier?',
		});

		expect(parsed.success).toBe(true);
	});

	it('rejects invalid email and short message', () => {
		const parsed = contactFormSchema.safeParse({
			name: 'A',
			email: 'not-an-email',
			subject: 'Order Support',
			message: 'Too short',
		});

		expect(parsed.success).toBe(false);
		if (!parsed.success) {
			const fields = parsed.error.issues.map((issue) => issue.path[0]);
			expect(fields).toContain('name');
			expect(fields).toContain('email');
			expect(fields).toContain('message');
		}
	});

	it('builds a properly encoded mailto URL with and without order number', () => {
		const withOrder = buildContactMailtoUrl('help@armoniq.com', {
			name: 'Carlos Santana',
			email: 'carlos@example.com',
			subject: 'Order Support',
			orderNumber: 'ARM-100',
			message: 'Checking my order status please.',
		});
		expect(withOrder).toContain('mailto:help%40armoniq.com?');
		expect(withOrder).toContain('Order+%23ARM-100');

		const withoutOrder = buildContactMailtoUrl('', {
			name: 'Ana Gomez',
			email: 'ana@example.com',
			subject: 'General Inquiry',
			orderNumber: '',
			message: 'Do you carry Fender Jazzmaster pickups?',
		});
		expect(withoutOrder).toContain('mailto:support%40armoniq.com?');
		expect(withoutOrder).toContain('Inquiry+from+Ana+Gomez');
	});
});
