'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import {
	forgotPasswordSchema,
	type ForgotPasswordFormValues,
} from '@/lib/auth-validation';
import { ApiClientError } from '@/services/api/api-error';
import { authApi } from '@/services/api/auth.api';
import { AuthCardShell } from '../AuthCardShell/AuthCardShell';

export function ForgotPasswordForm() {
	const [serverError, setServerError] = useState<string | null>(null);
	const [submittedMessage, setSubmittedMessage] = useState<string | null>(
		null,
	);

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<ForgotPasswordFormValues>({
		resolver: zodResolver(forgotPasswordSchema),
		defaultValues: { email: '' },
	});

	const onSubmit = async (values: ForgotPasswordFormValues) => {
		setServerError(null);
		try {
			const res = await authApi.forgotPassword(values.email.trim());
			setSubmittedMessage(
				res.message ||
					'If an account matches that email, we have sent a password reset link.',
			);
		} catch (error) {
			setServerError(
				error instanceof ApiClientError
					? error.message
					: 'Unable to process your request right now. Please try again.',
			);
		}
	};

	if (submittedMessage) {
		return (
			<AuthCardShell
				eyebrow="Password Recovery"
				title="Check your email"
				subtitle="Follow the secure link we sent to choose a new password."
			>
				<div className="sf-auth-status">
					<span
						className="sf-auth-status__icon sf-auth-status__icon--success"
						aria-hidden="true"
					>
						<CheckCircle2 size={28} />
					</span>
					<p className="sf-auth-status__copy">{submittedMessage}</p>
					<Link href={STORE_ROUTES.LOGIN} className="sf-auth-submit">
						<ArrowLeft size={16} aria-hidden="true" />
						<span>Back to Sign in</span>
					</Link>
				</div>
			</AuthCardShell>
		);
	}

	return (
		<AuthCardShell
			eyebrow="Password Recovery"
			title="Forgot your password?"
			subtitle="Enter your email address and we will send you a single-use reset link."
			footer={
				<>
					Remembered your password?{' '}
					<Link href={STORE_ROUTES.LOGIN}>Sign in</Link>
				</>
			}
		>
			{serverError ? (
				<div
					className="sf-auth-alert sf-auth-alert--error"
					role="alert"
				>
					<p>{serverError}</p>
				</div>
			) : null}

			<form
				className="sf-auth-form"
				onSubmit={handleSubmit(onSubmit)}
				noValidate
			>
				<div className="sf-auth-field">
					<label
						htmlFor="forgot-email"
						className="sf-auth-field__label"
					>
						Email address
					</label>
					<input
						id="forgot-email"
						type="email"
						autoComplete="email"
						className="sf-auth-field__input"
						aria-invalid={Boolean(errors.email)}
						aria-describedby={
							errors.email ? 'forgot-email-error' : undefined
						}
						{...register('email')}
					/>
					{errors.email ? (
						<p
							id="forgot-email-error"
							className="sf-auth-field__error"
						>
							{errors.email.message}
						</p>
					) : null}
				</div>

				<button
					type="submit"
					className="sf-auth-submit"
					disabled={isSubmitting}
				>
					<Mail size={16} aria-hidden="true" />
					<span>
						{isSubmitting ? 'Sending link...' : 'Send Reset Link'}
					</span>
				</button>
			</form>
		</AuthCardShell>
	);
}
