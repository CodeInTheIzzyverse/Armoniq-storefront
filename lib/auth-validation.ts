import { z } from 'zod';

export const PASSWORD_REGEX =
	/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?])[A-Za-z\d!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]{8,128}$/;

export const PASSWORD_REQUIREMENT_MESSAGE =
	'Password must be 8–128 characters with uppercase, lowercase, number, and special character.';

export const loginSchema = z.object({
	email: z.string().trim().email('Please enter a valid email address.'),
	password: z.string().min(1, 'Password is required.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const registerSchema = z
	.object({
		firstName: z
			.string()
			.trim()
			.min(1, 'First name is required.')
			.max(50, 'First name cannot exceed 50 characters.'),
		lastName: z
			.string()
			.trim()
			.min(1, 'Last name is required.')
			.max(50, 'Last name cannot exceed 50 characters.'),
		email: z.string().trim().email('Please enter a valid email address.'),
		password: z
			.string()
			.min(8, 'Password must be at least 8 characters.')
			.max(128, 'Password cannot exceed 128 characters.')
			.regex(PASSWORD_REGEX, PASSWORD_REQUIREMENT_MESSAGE),
		confirmPassword: z.string().min(1, 'Please confirm your password.'),
	})
	.refine((values) => values.password === values.confirmPassword, {
		message: 'Passwords do not match.',
		path: ['confirmPassword'],
	});

export type RegisterFormValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
	email: z.string().trim().email('Please enter a valid email address.'),
});

export type ForgotPasswordFormValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
	.object({
		newPassword: z
			.string()
			.min(8, 'Password must be at least 8 characters.')
			.max(128, 'Password cannot exceed 128 characters.')
			.regex(PASSWORD_REGEX, PASSWORD_REQUIREMENT_MESSAGE),
		confirmPassword: z.string().min(1, 'Please confirm your new password.'),
	})
	.refine((values) => values.newPassword === values.confirmPassword, {
		message: 'Passwords do not match.',
		path: ['confirmPassword'],
	});

export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export interface PasswordCheck {
	id: string;
	label: string;
	met: boolean;
}

export function getPasswordChecks(password: string): PasswordCheck[] {
	return [
		{
			id: 'length',
			label: 'At least 8 characters',
			met: password.length >= 8 && password.length <= 128,
		},
		{
			id: 'upper',
			label: 'One uppercase letter',
			met: /[A-Z]/.test(password),
		},
		{
			id: 'lower',
			label: 'One lowercase letter',
			met: /[a-z]/.test(password),
		},
		{
			id: 'number',
			label: 'One number',
			met: /\d/.test(password),
		},
		{
			id: 'special',
			label: 'One special character',
			met: /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password),
		},
	];
}

export function sanitizeRedirectPath(raw: string | null): string {
	if (!raw) {
		return '/account';
	}
	const trimmed = raw.trim();
	if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
		return trimmed;
	}
	return '/account';
}
