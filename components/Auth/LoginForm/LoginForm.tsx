'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff, Mail } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useAuthActions } from '@/hooks/useAuth';
import {
	loginSchema,
	sanitizeRedirectPath,
	type LoginFormValues,
} from '@/lib/auth-validation';
import { ApiClientError } from '@/services/api/api-error';
import { authApi } from '@/services/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { AuthCardShell } from '../AuthCardShell/AuthCardShell';

export function LoginForm() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const { login } = useAuthActions();

	const sessionExpired = useAuthStore((state) => state.sessionExpired);
	const [showPassword, setShowPassword] = useState(false);
	const [serverError, setServerError] = useState<string | null>(null);
	const [needsVerificationEmail, setNeedsVerificationEmail] = useState<
		string | null
	>(null);
	const [resendMessage, setResendMessage] = useState<string | null>(null);
	const [isResending, setIsResending] = useState(false);

	const {
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<LoginFormValues>({
		resolver: zodResolver(loginSchema),
		defaultValues: { email: '', password: '' },
	});

	const onSubmit = async (values: LoginFormValues) => {
		setServerError(null);
		setResendMessage(null);
		setNeedsVerificationEmail(null);

		try {
			await login({
				email: values.email.trim(),
				password: values.password,
			});
			const destination = sanitizeRedirectPath(searchParams.get('next'));
			router.push(destination);
		} catch (error) {
			const message =
				error instanceof ApiClientError
					? error.message
					: 'Unable to sign in. Please check your credentials and try again.';
			setServerError(message);
			if (message.toLowerCase().includes('verify your email')) {
				setNeedsVerificationEmail(values.email.trim());
			}
		}
	};

	const handleResendVerification = async () => {
		if (!needsVerificationEmail) {
			return;
		}
		setIsResending(true);
		try {
			const response = await authApi.resendVerification(
				needsVerificationEmail,
			);
			setResendMessage(
				response.message ||
					'Verification email sent. Please check your inbox.',
			);
		} catch (error) {
			const message =
				error instanceof ApiClientError
					? error.message
					: 'Could not resend verification email.';
			setServerError(message);
		} finally {
			setIsResending(false);
		}
	};

	return (
		<AuthCardShell
			eyebrow="Armoniq Account"
			title="Welcome back"
			subtitle="Sign in to manage your orders, saved favorites, and studio gear."
			footer={
				<>
					New to Armoniq?{' '}
					<Link href={STORE_ROUTES.REGISTER}>Create an account</Link>
				</>
			}
		>
			{sessionExpired ? (
				<div
					className="sf-auth-alert sf-auth-alert--warning"
					role="alert"
				>
					<p>Your session has expired. Please sign in again.</p>
				</div>
			) : null}

			{serverError ? (
				<div
					className="sf-auth-alert sf-auth-alert--error"
					role="alert"
				>
					<p>{serverError}</p>
					{needsVerificationEmail ? (
						<button
							type="button"
							className="sf-auth-secondary-btn"
							disabled={isResending}
							onClick={() => {
								void handleResendVerification();
							}}
						>
							<Mail size={15} aria-hidden="true" />
							<span>
								{isResending
									? 'Sending...'
									: 'Resend verification email'}
							</span>
						</button>
					) : null}
				</div>
			) : null}

			{resendMessage ? (
				<div
					className="sf-auth-alert sf-auth-alert--success"
					role="status"
				>
					<p>{resendMessage}</p>
				</div>
			) : null}

			<form
				className="sf-auth-form"
				onSubmit={handleSubmit(onSubmit)}
				noValidate
			>
				<div className="sf-auth-field">
					<label
						htmlFor="login-email"
						className="sf-auth-field__label"
					>
						Email address
					</label>
					<input
						id="login-email"
						type="email"
						autoComplete="email"
						className="sf-auth-field__input"
						aria-invalid={Boolean(errors.email)}
						aria-describedby={
							errors.email ? 'login-email-error' : undefined
						}
						{...register('email')}
					/>
					{errors.email ? (
						<p
							id="login-email-error"
							className="sf-auth-field__error"
						>
							{errors.email.message}
						</p>
					) : null}
				</div>

				<div className="sf-auth-field">
					<div className="sf-auth-field__top">
						<label
							htmlFor="login-password"
							className="sf-auth-field__label"
						>
							Password
						</label>
						<Link
							href={STORE_ROUTES.FORGOT_PASSWORD}
							className="sf-auth-field__link"
						>
							Forgot password?
						</Link>
					</div>
					<div className="sf-auth-field__control">
						<input
							id="login-password"
							type={showPassword ? 'text' : 'password'}
							autoComplete="current-password"
							className="sf-auth-field__input sf-auth-field__input--password"
							aria-invalid={Boolean(errors.password)}
							aria-describedby={
								errors.password
									? 'login-password-error'
									: undefined
							}
							{...register('password')}
						/>
						<button
							type="button"
							className="sf-auth-field__toggle"
							aria-label={
								showPassword
									? 'Hide password'
									: 'Show password'
							}
							onClick={() => setShowPassword((prev) => !prev)}
						>
							{showPassword ? (
								<EyeOff size={17} aria-hidden="true" />
							) : (
								<Eye size={17} aria-hidden="true" />
							)}
						</button>
					</div>
					{errors.password ? (
						<p
							id="login-password-error"
							className="sf-auth-field__error"
						>
							{errors.password.message}
						</p>
					) : null}
				</div>

				<button
					type="submit"
					className="sf-auth-submit"
					disabled={isSubmitting}
				>
					<span>{isSubmitting ? 'Signing in...' : 'Sign in'}</span>
					<ArrowRight size={16} aria-hidden="true" />
				</button>
			</form>
		</AuthCardShell>
	);
}
