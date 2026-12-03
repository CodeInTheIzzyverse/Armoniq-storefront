'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Mail, MessageSquare, Send } from 'lucide-react';
import { useForm, useWatch } from 'react-hook-form';
import { useStoreSettings } from '@/hooks/useStoreSettings';
import {
	buildContactMailtoUrl,
	CONTACT_SUBJECT_OPTIONS,
	contactFormSchema,
	type ContactFormValues,
} from '@/lib/contact-validation';
import { DEFAULT_STORE_SETTINGS } from '@/services/api/settings.api';
import { Section } from '@/components/Layout';
import { StoreInfoPanel } from '../StoreInfoPanel/StoreInfoPanel';
import '../Info.scss';

export function ContactView() {
	const { data: settings = DEFAULT_STORE_SETTINGS } = useStoreSettings();
	const [submittedValues, setSubmittedValues] =
		useState<ContactFormValues | null>(null);

	const {
		register,
		handleSubmit,
		control,
		reset,
		formState: { errors },
	} = useForm<ContactFormValues>({
		resolver: zodResolver(contactFormSchema),
		defaultValues: {
			name: '',
			email: '',
			subject: CONTACT_SUBJECT_OPTIONS[0],
			orderNumber: '',
			message: '',
		},
	});

	const messageValue = useWatch({ control, name: 'message' }) ?? '';

	const onSubmit = (values: ContactFormValues) => {
		setSubmittedValues(values);
	};

	const handleReset = () => {
		setSubmittedValues(null);
		reset();
	};

	const supportEmail = settings.contact.email ?? 'support@armoniq.com';
	const mailtoHref = submittedValues
		? buildContactMailtoUrl(supportEmail, submittedValues)
		: null;

	return (
		<Section containerSize="wide" variant="compact">
			<header className="sf-info-hero">
				<span className="sf-info-eyebrow font-mono">
					<MessageSquare size={13} aria-hidden="true" />
					<span>Customer Support</span>
				</span>
				<h1>Contact {settings.storeName}</h1>
				<p>
					Questions about an instrument, studio setup, or existing
					order? Reach our specialists directly and we will respond
					within one business day.
				</p>
			</header>

			<div className="sf-contact-layout">
				<div className="sf-info-card">
					<h2>Send Us a Message</h2>

					{submittedValues ? (
						<div
							className="sf-contact-confirmation"
							role="status"
							aria-live="polite"
						>
							<h3>
								<CheckCircle2 size={20} aria-hidden="true" />
								<span>Message prepared for {settings.storeName}</span>
							</h3>
							<p>
								Thank you, <strong>{submittedValues.name}</strong>.
								Your inquiry about{' '}
								<strong>{submittedValues.subject}</strong> is ready.
								Open your email client below to dispatch it
								directly to <strong>{supportEmail}</strong>, or
								call us during support hours.
							</p>
							<div className="sf-contact-confirmation__actions">
								{mailtoHref ? (
									<a href={mailtoHref} className="sf-info-btn">
										<Mail size={16} aria-hidden="true" />
										<span>Send via Email Client</span>
									</a>
								) : null}
								<button
									type="button"
									className="sf-info-btn sf-info-btn--secondary"
									onClick={handleReset}
								>
									Send Another Message
								</button>
							</div>
						</div>
					) : (
						<form
							className="sf-contact-form"
							onSubmit={handleSubmit(onSubmit)}
							noValidate
						>
							<div className="sf-contact-form__row">
								<div className="sf-contact-field">
									<label htmlFor="contact-name">Full Name</label>
									<input
										id="contact-name"
										type="text"
										autoComplete="name"
										placeholder="Carlos Santana"
										aria-invalid={Boolean(errors.name)}
										{...register('name')}
									/>
									{errors.name ? (
										<p
											className="sf-contact-field__error"
											role="alert"
										>
											{errors.name.message}
										</p>
									) : null}
								</div>

								<div className="sf-contact-field">
									<label htmlFor="contact-email">
										Email Address
									</label>
									<input
										id="contact-email"
										type="email"
										autoComplete="email"
										placeholder="you@example.com"
										aria-invalid={Boolean(errors.email)}
										{...register('email')}
									/>
									{errors.email ? (
										<p
											className="sf-contact-field__error"
											role="alert"
										>
											{errors.email.message}
										</p>
									) : null}
								</div>
							</div>

							<div className="sf-contact-form__row">
								<div className="sf-contact-field">
									<label htmlFor="contact-subject">Subject</label>
									<select
										id="contact-subject"
										aria-invalid={Boolean(errors.subject)}
										{...register('subject')}
									>
										{CONTACT_SUBJECT_OPTIONS.map((option) => (
											<option key={option} value={option}>
												{option}
											</option>
										))}
									</select>
									{errors.subject ? (
										<p
											className="sf-contact-field__error"
											role="alert"
										>
											{errors.subject.message}
										</p>
									) : null}
								</div>

								<div className="sf-contact-field">
									<label htmlFor="contact-order">
										Order Number (optional)
									</label>
									<input
										id="contact-order"
										type="text"
										placeholder="e.g. ARM-2026-0042"
										aria-invalid={Boolean(errors.orderNumber)}
										{...register('orderNumber')}
									/>
									{errors.orderNumber ? (
										<p
											className="sf-contact-field__error"
											role="alert"
										>
											{errors.orderNumber.message}
										</p>
									) : null}
								</div>
							</div>

							<div className="sf-contact-field">
								<label htmlFor="contact-message">Message</label>
								<textarea
									id="contact-message"
									rows={5}
									placeholder="Tell us how we can help with your instrument or order..."
									aria-invalid={Boolean(errors.message)}
									{...register('message')}
								/>
								<div className="sf-contact-field__meta">
									<span>
										{errors.message ? (
											<span
												className="sf-contact-field__error"
												role="alert"
											>
												{errors.message.message}
											</span>
										) : (
											'Minimum 10 characters'
										)}
									</span>
									<span>{messageValue.length} / 2000</span>
								</div>
							</div>

							<div>
								<button type="submit" className="sf-info-btn">
									<Send size={16} aria-hidden="true" />
									<span>Send Message</span>
								</button>
							</div>
						</form>
					)}
				</div>

				<StoreInfoPanel showPolicyLinks />
			</div>
		</Section>
	);
}
