'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
	AlertTriangle,
	ArrowRight,
	CheckCircle2,
	Mail,
} from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { ApiClientError } from '@/services/api/api-error';
import { authApi } from '@/services/api/auth.api';
import { LoadingState } from '@/components/UI';
import { AuthCardShell } from '../AuthCardShell/AuthCardShell';

type VerificationState = 'verifying' | 'success' | 'error' | 'missing';

export function VerifyEmailView() {
	const searchParams = useSearchParams();
	const token = searchParams.get('token')?.trim() ?? '';
	const userId = searchParams.get('userId')?.trim() ?? '';

	const hasParams = Boolean(token && userId);
	const [resultStatus, setResultStatus] = useState<'verifying' | 'success' | 'error'>(
		'verifying',
	);
	const [message, setMessage] = useState<string>('');
	const [resendEmail, setResendEmail] = useState('');
	const [resendNotice, setResendNotice] = useState<string | null>(null);
	const [isResending, setIsResending] = useState(false);

	const attemptedKeyRef = useRef<string | null>(null);

	useEffect(() => {
		if (!hasParams) {
			return;
		}
		const requestKey = `${userId}:${token}`;
		if (attemptedKeyRef.current === requestKey) {
			return;
		}
		attemptedKeyRef.current = requestKey;

		let active = true;

		authApi
			.verifyEmail(token, userId)
			.then((res) => {
				if (!active) {
					return;
				}
				setResultStatus('success');
				setMessage(
					res.message ||
						'Your email has been verified. You can now sign in to Armoniq.',
				);
			})
			.catch((error) => {
				if (!active) {
					return;
				}
				setResultStatus('error');
				setMessage(
					error instanceof ApiClientError
						? error.message
						: 'This verification link is invalid or has expired.',
				);
			});

		return () => {
			active = false;
		};
	}, [hasParams, token, userId]);

	const status: VerificationState = hasParams ? resultStatus : 'missing';

	const handleResend = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		const trimmed = resendEmail.trim();
		if (!trimmed) {
			return;
		}
		setIsResending(true);
		setResendNotice(null);
		try {
			const res = await authApi.resendVerification(trimmed);
			setResendNotice(
				res.message ||
					'A fresh verification link has been sent to your email.',
			);
		} catch (error) {
			setResendNotice(
				error instanceof ApiClientError
					? error.message
					: 'Unable to resend verification email right now.',
			);
		} finally {
			setIsResending(false);
		}
	};

	if (status === 'verifying') {
		return (
			<AuthCardShell
				eyebrow="Email Verification"
				title="Verifying your email"
				subtitle="Please hold on while we activate your Armoniq account."
			>
				<LoadingState
					variant="inline"
					label="Confirming verification token..."
				/>
			</AuthCardShell>
		);
	}

	if (status === 'success') {
		return (
			<AuthCardShell
				eyebrow="Email Verified"
				title="Account activated"
				subtitle="You are all set to explore instruments and place orders."
			>
				<div className="sf-auth-status">
					<span
						className="sf-auth-status__icon sf-auth-status__icon--success"
						aria-hidden="true"
					>
						<CheckCircle2 size={28} />
					</span>
					<p className="sf-auth-status__copy">{message}</p>
					<Link href={STORE_ROUTES.LOGIN} className="sf-auth-submit">
						<span>Sign in to Armoniq</span>
						<ArrowRight size={16} aria-hidden="true" />
					</Link>
				</div>
			</AuthCardShell>
		);
	}

	return (
		<AuthCardShell
			eyebrow="Email Verification"
			title={
				status === 'missing'
					? 'Missing verification link'
					: 'Verification failed'
			}
			subtitle="Request a new verification email below if your link expired."
			footer={
				<Link href={STORE_ROUTES.LOGIN}>Back to Sign in</Link>
			}
		>
			<div className="sf-auth-status">
				<span
					className="sf-auth-status__icon sf-auth-status__icon--danger"
					aria-hidden="true"
				>
					<AlertTriangle size={26} />
				</span>
				<p className="sf-auth-status__copy">
					{status === 'missing'
						? 'This verification link is incomplete. Enter your email to request a new one.'
						: message}
				</p>
			</div>

			{resendNotice ? (
				<div
					className="sf-auth-alert sf-auth-alert--success"
					role="status"
				>
					<p>{resendNotice}</p>
				</div>
			) : null}

			<form className="sf-auth-form" onSubmit={handleResend}>
				<div className="sf-auth-field">
					<label
						htmlFor="resend-verification-email"
						className="sf-auth-field__label"
					>
						Email address
					</label>
					<input
						id="resend-verification-email"
						type="email"
						required
						autoComplete="email"
						value={resendEmail}
						onChange={(event) => setResendEmail(event.target.value)}
						placeholder="you@example.com"
						className="sf-auth-field__input"
					/>
				</div>
				<button
					type="submit"
					className="sf-auth-submit"
					disabled={isResending}
				>
					<Mail size={16} aria-hidden="true" />
					<span>
						{isResending
							? 'Sending...'
							: 'Resend verification email'}
					</span>
				</button>
			</form>
		</AuthCardShell>
	);
}
