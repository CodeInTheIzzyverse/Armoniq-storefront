'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Check, CheckCircle2, Eye, EyeOff, Mail } from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useAuthActions } from '@/hooks/useAuth';
import {
	getPasswordChecks,
	registerSchema,
	type RegisterFormValues,
} from '@/lib/auth-validation';
import { cn } from '@/lib/utils';
import { ApiClientError } from '@/services/api/api-error';
import { authApi } from '@/services/api/auth.api';
import { AuthCardShell } from '../AuthCardShell/AuthCardShell';

export function RegisterForm() {
	const { register: registerAccount } = useAuthActions();
	const [showPassword, setShowPassword] = useState(false);
	const [serverError, setServerError] = useState<string | null>(null);
	const [registeredEmail, setRegisteredEmail] = useState<string | null>(null);
	const [resendStatus, setResendStatus] = useState<string | null>(null);
	const [isResending, setIsResending] = useState(false);

	const {
		control,
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<RegisterFormValues>({
		resolver: zodResolver(registerSchema),
		defaultValues: {
			firstName: '',
			lastName: '',
			email: '',
			password: '',
			confirmPassword: '',
		},
	});

	const passwordValue = useWatch({ control, name: 'password' }) ?? '';
	const passwordChecks = getPasswordChecks(passwordValue);

	const onSubmit = async (values: RegisterFormValues) => {
		setServerError(null);
		try {
			await registerAccount({
				firstName: values.firstName.trim(),
				lastName: values.lastName.trim(),
				email: values.email.trim(),
				password: values.password,
			});
			setRegisteredEmail(values.email.trim());
		} catch (error) {
			const message =
				error instanceof ApiClientError
					? error.message
					: 'Unable to create your account right now. Please try again.';
			setServerError(message);
		}
	};

	const handleResend = async () => {
		if (!registeredEmail) {
			return;
		}
		setIsResending(true);
		setResendStatus(null);
		try {
			const res = await authApi.resendVerification(registeredEmail);
			setResendStatus(
				res.message || 'Verification email resent to your inbox.',
			);
		} catch (error) {
			setResendStatus(
				error instanceof ApiClientError
					? error.message
					: 'Could not resend verification email.',
			);
		} finally {
			setIsResending(false);
		}
	};

	if (registeredEmail) {
		return (
			<AuthCardShell
				eyebrow="Account Created"
				title="Check your inbox"
				subtitle="One last step before you start exploring Armoniq."
			>
				<div className="sf-auth-status">
					<span
						className="sf-auth-status__icon sf-auth-status__icon--success"
						aria-hidden="true"
					>
						<CheckCircle2 size={28} />
					</span>
					<p className="sf-auth-status__copy">
						We sent a verification link to{' '}
						<strong>{registeredEmail}</strong>. Open the link in
						your email to activate your account and sign in.
					</p>

					{resendStatus ? (
						<div
							className="sf-auth-alert sf-auth-alert--success"
							role="status"
						>
							<p>{resendStatus}</p>
						</div>
					) : null}

					<Link href={STORE_ROUTES.LOGIN} className="sf-auth-submit">
						<span>Go to Sign in</span>
						<ArrowRight size={16} aria-hidden="true" />
					</Link>

					<button
						type="button"
						className="sf-auth-secondary-btn"
						disabled={isResending}
						onClick={() => {
							void handleResend();
						}}
					>
						<Mail size={15} aria-hidden="true" />
						<span>
							{isResending
								? 'Resending...'
								: 'Resend verification email'}
						</span>
					</button>
				</div>
			</AuthCardShell>
		);
	}

	return (
		<AuthCardShell
			eyebrow="Join Armoniq"
			title="Create your account"
			subtitle="Save favorite gear, track studio orders, and review instruments."
			footer={
				<>
					Already have an account?{' '}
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
				<div className="sf-auth-form__row">
					<div className="sf-auth-field">
						<label
							htmlFor="register-first-name"
							className="sf-auth-field__label"
						>
							First name
						</label>
						<input
							id="register-first-name"
							type="text"
							autoComplete="given-name"
							className="sf-auth-field__input"
							aria-invalid={Boolean(errors.firstName)}
							aria-describedby={
								errors.firstName
									? 'register-first-name-error'
									: undefined
							}
							{...register('firstName')}
						/>
						{errors.firstName ? (
							<p
								id="register-first-name-error"
								className="sf-auth-field__error"
							>
								{errors.firstName.message}
							</p>
						) : null}
					</div>

					<div className="sf-auth-field">
						<label
							htmlFor="register-last-name"
							className="sf-auth-field__label"
						>
							Last name
						</label>
						<input
							id="register-last-name"
							type="text"
							autoComplete="family-name"
							className="sf-auth-field__input"
							aria-invalid={Boolean(errors.lastName)}
							aria-describedby={
								errors.lastName
									? 'register-last-name-error'
									: undefined
							}
							{...register('lastName')}
						/>
						{errors.lastName ? (
							<p
								id="register-last-name-error"
								className="sf-auth-field__error"
							>
								{errors.lastName.message}
							</p>
						) : null}
					</div>
				</div>

				<div className="sf-auth-field">
					<label
						htmlFor="register-email"
						className="sf-auth-field__label"
					>
						Email address
					</label>
					<input
						id="register-email"
						type="email"
						autoComplete="email"
						className="sf-auth-field__input"
						aria-invalid={Boolean(errors.email)}
						aria-describedby={
							errors.email ? 'register-email-error' : undefined
						}
						{...register('email')}
					/>
					{errors.email ? (
						<p
							id="register-email-error"
							className="sf-auth-field__error"
						>
							{errors.email.message}
						</p>
					) : null}
				</div>

				<div className="sf-auth-field">
					<label
						htmlFor="register-password"
						className="sf-auth-field__label"
					>
						Password
					</label>
					<div className="sf-auth-field__control">
						<input
							id="register-password"
							type={showPassword ? 'text' : 'password'}
							autoComplete="new-password"
							className="sf-auth-field__input sf-auth-field__input--password"
							aria-invalid={Boolean(errors.password)}
							aria-describedby={
								errors.password
									? 'register-password-error'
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
							id="register-password-error"
							className="sf-auth-field__error"
						>
							{errors.password.message}
						</p>
					) : null}
					<ul
						className="sf-auth-checklist"
						aria-label="Password requirements"
					>
						{passwordChecks.map((check) => (
							<li
								key={check.id}
								className={cn(
									'sf-auth-checklist__item',
									check.met && 'sf-auth-checklist__item--met',
								)}
							>
								<Check size={13} aria-hidden="true" />
								<span>{check.label}</span>
							</li>
						))}
					</ul>
				</div>

				<div className="sf-auth-field">
					<label
						htmlFor="register-confirm-password"
						className="sf-auth-field__label"
					>
						Confirm password
					</label>
					<input
						id="register-confirm-password"
						type={showPassword ? 'text' : 'password'}
						autoComplete="new-password"
						className="sf-auth-field__input"
						aria-invalid={Boolean(errors.confirmPassword)}
						aria-describedby={
							errors.confirmPassword
								? 'register-confirm-error'
								: undefined
						}
						{...register('confirmPassword')}
					/>
					{errors.confirmPassword ? (
						<p
							id="register-confirm-error"
							className="sf-auth-field__error"
						>
							{errors.confirmPassword.message}
						</p>
					) : null}
				</div>

				<button
					type="submit"
					className="sf-auth-submit"
					disabled={isSubmitting}
				>
					<span>
						{isSubmitting ? 'Creating account...' : 'Create Account'}
					</span>
					<ArrowRight size={16} aria-hidden="true" />
				</button>
			</form>
		</AuthCardShell>
	);
}
