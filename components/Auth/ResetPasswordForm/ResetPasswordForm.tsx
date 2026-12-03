'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
	AlertTriangle,
	ArrowRight,
	Check,
	CheckCircle2,
	Eye,
	EyeOff,
} from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import {
	getPasswordChecks,
	resetPasswordSchema,
	type ResetPasswordFormValues,
} from '@/lib/auth-validation';
import { cn } from '@/lib/utils';
import { ApiClientError } from '@/services/api/api-error';
import { authApi } from '@/services/api/auth.api';
import { AuthCardShell } from '../AuthCardShell/AuthCardShell';

export function ResetPasswordForm() {
	const searchParams = useSearchParams();
	const token = searchParams.get('token')?.trim() ?? '';
	const userId = searchParams.get('userId')?.trim() ?? '';
	const hasValidParams = Boolean(token && userId);

	const [showPassword, setShowPassword] = useState(false);
	const [serverError, setServerError] = useState<string | null>(null);
	const [successMessage, setSuccessMessage] = useState<string | null>(null);

	const {
		control,
		register,
		handleSubmit,
		formState: { errors, isSubmitting },
	} = useForm<ResetPasswordFormValues>({
		resolver: zodResolver(resetPasswordSchema),
		defaultValues: { newPassword: '', confirmPassword: '' },
	});

	const newPasswordValue = useWatch({ control, name: 'newPassword' }) ?? '';
	const passwordChecks = getPasswordChecks(newPasswordValue);

	const onSubmit = async (values: ResetPasswordFormValues) => {
		setServerError(null);
		try {
			const res = await authApi.resetPassword({
				userId,
				token,
				newPassword: values.newPassword,
			});
			setSuccessMessage(
				res.message ||
					'Your password has been reset. You can now sign in with your new password.',
			);
		} catch (error) {
			setServerError(
				error instanceof ApiClientError
					? error.message
					: 'This reset link is invalid or expired. Please request a new one.',
			);
		}
	};

	if (!hasValidParams) {
		return (
			<AuthCardShell
				eyebrow="Reset Password"
				title="Invalid reset link"
				subtitle="This password reset link is missing required security parameters."
			>
				<div className="sf-auth-status">
					<span
						className="sf-auth-status__icon sf-auth-status__icon--danger"
						aria-hidden="true"
					>
						<AlertTriangle size={26} />
					</span>
					<p className="sf-auth-status__copy">
						Please request a fresh password reset link to update
						your password.
					</p>
					<Link
						href={STORE_ROUTES.FORGOT_PASSWORD}
						className="sf-auth-submit"
					>
						<span>Request new reset link</span>
						<ArrowRight size={16} aria-hidden="true" />
					</Link>
				</div>
			</AuthCardShell>
		);
	}

	if (successMessage) {
		return (
			<AuthCardShell
				eyebrow="Password Updated"
				title="Password reset complete"
				subtitle="Your account is secured with your new password."
			>
				<div className="sf-auth-status">
					<span
						className="sf-auth-status__icon sf-auth-status__icon--success"
						aria-hidden="true"
					>
						<CheckCircle2 size={28} />
					</span>
					<p className="sf-auth-status__copy">{successMessage}</p>
					<Link href={STORE_ROUTES.LOGIN} className="sf-auth-submit">
						<span>Sign in now</span>
						<ArrowRight size={16} aria-hidden="true" />
					</Link>
				</div>
			</AuthCardShell>
		);
	}

	return (
		<AuthCardShell
			eyebrow="Reset Password"
			title="Choose a new password"
			subtitle="Enter a strong password to regain access to your Armoniq account."
			footer={
				<Link href={STORE_ROUTES.LOGIN}>Back to Sign in</Link>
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
						htmlFor="reset-new-password"
						className="sf-auth-field__label"
					>
						New password
					</label>
					<div className="sf-auth-field__control">
						<input
							id="reset-new-password"
							type={showPassword ? 'text' : 'password'}
							autoComplete="new-password"
							className="sf-auth-field__input sf-auth-field__input--password"
							aria-invalid={Boolean(errors.newPassword)}
							aria-describedby={
								errors.newPassword
									? 'reset-new-password-error'
									: undefined
							}
							{...register('newPassword')}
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
					{errors.newPassword ? (
						<p
							id="reset-new-password-error"
							className="sf-auth-field__error"
						>
							{errors.newPassword.message}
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
						htmlFor="reset-confirm-password"
						className="sf-auth-field__label"
					>
						Confirm new password
					</label>
					<input
						id="reset-confirm-password"
						type={showPassword ? 'text' : 'password'}
						autoComplete="new-password"
						className="sf-auth-field__input"
						aria-invalid={Boolean(errors.confirmPassword)}
						aria-describedby={
							errors.confirmPassword
								? 'reset-confirm-password-error'
								: undefined
						}
						{...register('confirmPassword')}
					/>
					{errors.confirmPassword ? (
						<p
							id="reset-confirm-password-error"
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
						{isSubmitting ? 'Updating password...' : 'Reset Password'}
					</span>
					<ArrowRight size={16} aria-hidden="true" />
				</button>
			</form>
		</AuthCardShell>
	);
}
