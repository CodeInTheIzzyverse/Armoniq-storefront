import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	forgotPasswordSchema,
	getPasswordChecks,
	loginSchema,
	registerSchema,
	resetPasswordSchema,
	sanitizeRedirectPath,
} from '@/lib/auth-validation';
import { authApi } from '@/services/api/auth.api';
import { apiClient } from '@/services/api/client';

describe('auth-validation & authApi', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('validates login, register, forgot, and reset schemas plus password strength and redirects', () => {
		expect(
			loginSchema.safeParse({
				email: 'isa@armoniq.com',
				password: 'secret',
			}).success,
		).toBe(true);
		expect(
			loginSchema.safeParse({ email: 'bad', password: '' }).success,
		).toBe(false);

		expect(
			registerSchema.safeParse({
				firstName: 'Isabela',
				lastName: 'Rojas',
				email: 'isa@armoniq.com',
				password: 'StrongPassword1!',
				confirmPassword: 'StrongPassword1!',
			}).success,
		).toBe(true);
		expect(
			registerSchema.safeParse({
				firstName: 'Isabela',
				lastName: 'Rojas',
				email: 'isa@armoniq.com',
				password: 'weak',
				confirmPassword: 'other',
			}).success,
		).toBe(false);

		expect(
			forgotPasswordSchema.safeParse({ email: 'isa@armoniq.com' })
				.success,
		).toBe(true);
		expect(
			resetPasswordSchema.safeParse({
				newPassword: 'StrongPassword1!',
				confirmPassword: 'StrongPassword1!',
			}).success,
		).toBe(true);

		const checks = getPasswordChecks('StrongPassword1!');
		expect(checks.every((check) => check.met)).toBe(true);

		expect(sanitizeRedirectPath('/checkout')).toBe('/checkout');
		expect(sanitizeRedirectPath('//evil.com')).toBe('/account');
		expect(sanitizeRedirectPath('https://evil.com')).toBe('/account');
		expect(sanitizeRedirectPath(null)).toBe('/account');
	});

	it('invokes all backend authentication endpoints via authApi', async () => {
		const postSpy = vi
			.spyOn(apiClient, 'post')
			.mockResolvedValue({ data: { message: 'ok', id: 'u1' } });
		const getSpy = vi
			.spyOn(apiClient, 'get')
			.mockResolvedValue({ data: { id: 'u1', email: 'isa@armoniq.com' } });

		await authApi.login({ email: 'isa@armoniq.com', password: 'Password1!' });
		await authApi.register({
			firstName: 'Isabela',
			lastName: 'Rojas',
			email: 'isa@armoniq.com',
			password: 'Password1!',
		});
		await authApi.logout();
		await authApi.refresh();
		await authApi.getMe();
		await authApi.verifyEmail('tok-1', 'u1');
		await authApi.resendVerification('isa@armoniq.com');
		await authApi.forgotPassword('isa@armoniq.com');
		await authApi.resetPassword({
			userId: 'u1',
			token: 'tok-1',
			newPassword: 'Password1!',
		});

		expect(postSpy).toHaveBeenCalledTimes(8);
		expect(getSpy).toHaveBeenCalledTimes(1);
	});
});
