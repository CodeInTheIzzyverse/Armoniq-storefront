import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
	ForgotPasswordForm,
	LoginForm,
	RegisterForm,
	ResetPasswordForm,
	VerifyEmailView,
} from '@/components/Auth';
import { ApiClientError } from '@/services/api/api-error';
import { authApi } from '@/services/api/auth.api';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';

const mockPush = vi.fn();
let mockSearchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: mockPush }),
	useSearchParams: () => mockSearchParams,
}));

function renderWithQuery(ui: React.ReactNode) {
	const client = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	});
	return render(
		<QueryClientProvider client={client}>{ui}</QueryClientProvider>,
	);
}

describe('Authentication Pages & Flows (M7)', () => {
	beforeEach(() => {
		mockPush.mockReset();
		mockSearchParams = new URLSearchParams();
		useAuthStore.getState().clearSession();
		useUiStore.getState().clearToasts();
	});

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('handles LoginForm unverified-email resend and successful redirect', async () => {
		const user = userEvent.setup();
		mockSearchParams = new URLSearchParams('next=/checkout');

		const loginSpy = vi
			.spyOn(authApi, 'login')
			.mockRejectedValueOnce(
				new ApiClientError({
					statusCode: 401,
					message: 'Please verify your email address before logging in.',
				}),
			)
			.mockResolvedValueOnce({
				id: 'cust-1',
				firstName: 'Isabela',
				lastName: 'Rojas',
				email: 'isa@armoniq.com',
				role: 'CLIENT',
				accessTokenExpiresIn: 900,
				refreshTokenExpiresIn: 2592000,
			});
		const resendSpy = vi
			.spyOn(authApi, 'resendVerification')
			.mockResolvedValue({ message: 'Verification email resent.' });

		renderWithQuery(<LoginForm />);

		await user.type(screen.getByLabelText('Email address'), 'isa@armoniq.com');
		await user.type(screen.getByLabelText('Password'), 'StrongPass1!');
		await user.click(screen.getByRole('button', { name: 'Sign in' }));

		expect(
			await screen.findByText(/Please verify your email address/i),
		).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', { name: /Resend verification email/i }),
		);
		expect(resendSpy).toHaveBeenCalledWith('isa@armoniq.com');
		expect(
			await screen.findByText('Verification email resent.'),
		).toBeInTheDocument();

		await user.click(screen.getByRole('button', { name: 'Sign in' }));
		expect(loginSpy).toHaveBeenCalledTimes(2);
		expect(mockPush).toHaveBeenCalledWith('/checkout');
		expect(useAuthStore.getState().status).toBe('authenticated');
	});

	it('validates and submits RegisterForm and renders inbox confirmation', async () => {
		const user = userEvent.setup();
		vi.spyOn(authApi, 'register').mockResolvedValue({
			id: 'cust-2',
			firstName: 'Isabela',
			lastName: 'Rojas',
			email: 'new@armoniq.com',
			role: 'CLIENT',
			isEmailVerified: false,
			message: 'Registration successful.',
		});
		const resendSpy = vi
			.spyOn(authApi, 'resendVerification')
			.mockResolvedValue({ message: 'Email resent.' });

		renderWithQuery(<RegisterForm />);

		await user.type(screen.getByLabelText('First name'), 'Isabela');
		await user.type(screen.getByLabelText('Last name'), 'Rojas');
		await user.type(screen.getByLabelText('Email address'), 'new@armoniq.com');
		await user.type(screen.getByLabelText('Password'), 'StrongPass1!');
		await user.type(
			screen.getByLabelText('Confirm password'),
			'StrongPass1!',
		);
		await user.click(
			screen.getByRole('button', { name: 'Create Account' }),
		);

		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Check your inbox',
			}),
		).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', { name: /Resend verification email/i }),
		);
		expect(resendSpy).toHaveBeenCalledWith('new@armoniq.com');
	});

	it('handles VerifyEmailView success, error, and missing-params states', async () => {
		const user = userEvent.setup();
		mockSearchParams = new URLSearchParams('token=tok-ok&userId=u-1');
		vi.spyOn(authApi, 'verifyEmail').mockResolvedValueOnce({
			message: 'Email verified successfully!',
		});

		const { unmount } = renderWithQuery(<VerifyEmailView />);
		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Account activated',
			}),
		).toBeInTheDocument();
		unmount();

		// Missing params + resend
		mockSearchParams = new URLSearchParams();
		vi.spyOn(authApi, 'resendVerification').mockResolvedValue({
			message: 'Fresh link sent.',
		});

		renderWithQuery(<VerifyEmailView />);
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: 'Missing verification link',
			}),
		).toBeInTheDocument();

		await user.type(
			screen.getByLabelText('Email address'),
			'isa@armoniq.com',
		);
		await user.click(
			screen.getByRole('button', { name: /Resend verification email/i }),
		);
		expect(await screen.findByText('Fresh link sent.')).toBeInTheDocument();
	});

	it('submits ForgotPasswordForm and ResetPasswordForm cleanly', async () => {
		const user = userEvent.setup();
		vi.spyOn(authApi, 'forgotPassword').mockResolvedValue({
			message: 'Reset link sent if email exists.',
		});

		const { unmount } = renderWithQuery(<ForgotPasswordForm />);
		await user.type(
			screen.getByLabelText('Email address'),
			'isa@armoniq.com',
		);
		await user.click(
			screen.getByRole('button', { name: 'Send Reset Link' }),
		);
		expect(
			await screen.findByText('Reset link sent if email exists.'),
		).toBeInTheDocument();
		unmount();

		// Invalid reset link
		mockSearchParams = new URLSearchParams();
		const invalidView = renderWithQuery(<ResetPasswordForm />);
		expect(
			screen.getByRole('heading', {
				level: 1,
				name: 'Invalid reset link',
			}),
		).toBeInTheDocument();
		invalidView.unmount();

		// Valid reset link
		mockSearchParams = new URLSearchParams('token=reset-1&userId=u-1');
		const resetSpy = vi.spyOn(authApi, 'resetPassword').mockResolvedValue({
			message: 'Password updated successfully.',
		});

		renderWithQuery(<ResetPasswordForm />);
		await user.type(
			screen.getByLabelText('New password'),
			'NewStrongPass1!',
		);
		await user.type(
			screen.getByLabelText('Confirm new password'),
			'NewStrongPass1!',
		);
		await user.click(
			screen.getByRole('button', { name: 'Reset Password' }),
		);

		expect(resetSpy).toHaveBeenCalledWith({
			userId: 'u-1',
			token: 'reset-1',
			newPassword: 'NewStrongPass1!',
		});
		expect(
			await screen.findByRole('heading', {
				level: 1,
				name: 'Password reset complete',
			}),
		).toBeInTheDocument();
	});

	it('renders client validation errors, password visibility toggles, session-expired banners, and API error alerts', async () => {
		const user = userEvent.setup();

		// LoginForm: sessionExpired + validation + password toggle
		useAuthStore.getState().markSessionExpired();
		const loginView = renderWithQuery(<LoginForm />);
		expect(
			screen.getByText(/Your session has expired/i),
		).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Show password' }));
		expect(
			screen.getByRole('button', { name: 'Hide password' }),
		).toBeInTheDocument();
		await user.click(screen.getByRole('button', { name: 'Sign in' }));
		expect(
			await screen.findByText('Please enter a valid email address.'),
		).toBeInTheDocument();
		expect(screen.getByText('Password is required.')).toBeInTheDocument();
		loginView.unmount();

		// RegisterForm: validation errors + password toggle + server error
		vi.spyOn(authApi, 'register').mockRejectedValueOnce(
			new ApiClientError({
				statusCode: 409,
				message: 'Email already exists.',
			}),
		);
		const regView = renderWithQuery(<RegisterForm />);
		await user.click(screen.getByRole('button', { name: 'Show password' }));
		await user.click(
			screen.getByRole('button', { name: 'Create Account' }),
		);
		expect(
			await screen.findByText('First name is required.'),
		).toBeInTheDocument();
		expect(screen.getByText('Last name is required.')).toBeInTheDocument();

		await user.type(screen.getByLabelText('First name'), 'Isa');
		await user.type(screen.getByLabelText('Last name'), 'Rojas');
		await user.type(screen.getByLabelText('Email address'), 'dup@armoniq.com');
		await user.type(screen.getByLabelText('Password'), 'StrongPass1!');
		await user.type(
			screen.getByLabelText('Confirm password'),
			'StrongPass1!',
		);
		await user.click(
			screen.getByRole('button', { name: 'Create Account' }),
		);
		expect(
			await screen.findByText('Email already exists.'),
		).toBeInTheDocument();
		regView.unmount();

		// VerifyEmailView: expired token API error
		mockSearchParams = new URLSearchParams('token=expired&userId=u-1');
		vi.spyOn(authApi, 'verifyEmail').mockRejectedValueOnce(
			new ApiClientError({
				statusCode: 400,
				message: 'Verification token expired.',
			}),
		);
		const verifyView = renderWithQuery(<VerifyEmailView />);
		expect(
			await screen.findByText('Verification token expired.'),
		).toBeInTheDocument();
		verifyView.unmount();

		// ForgotPasswordForm: validation + server error
		vi.spyOn(authApi, 'forgotPassword').mockRejectedValueOnce(
			new ApiClientError({
				statusCode: 429,
				message: 'Too many requests.',
			}),
		);
		const forgotView = renderWithQuery(<ForgotPasswordForm />);
		await user.click(
			screen.getByRole('button', { name: 'Send Reset Link' }),
		);
		expect(
			await screen.findByText('Please enter a valid email address.'),
		).toBeInTheDocument();
		await user.type(screen.getByLabelText('Email address'), 'isa@armoniq.com');
		await user.click(
			screen.getByRole('button', { name: 'Send Reset Link' }),
		);
		expect(
			await screen.findByText('Too many requests.'),
		).toBeInTheDocument();
		forgotView.unmount();

		// ResetPasswordForm: validation + password toggle + server error
		mockSearchParams = new URLSearchParams('token=bad&userId=u-1');
		vi.spyOn(authApi, 'resetPassword').mockRejectedValueOnce(
			new ApiClientError({
				statusCode: 400,
				message: 'Reset token has expired.',
			}),
		);
		renderWithQuery(<ResetPasswordForm />);
		await user.click(screen.getByRole('button', { name: 'Show password' }));
		await user.click(
			screen.getByRole('button', { name: 'Reset Password' }),
		);
		expect(
			await screen.findByText('Password must be at least 8 characters.'),
		).toBeInTheDocument();
		await user.type(screen.getByLabelText('New password'), 'StrongPass1!');
		await user.type(
			screen.getByLabelText('Confirm new password'),
			'StrongPass1!',
		);
		await user.click(
			screen.getByRole('button', { name: 'Reset Password' }),
		);
		expect(
			await screen.findByText('Reset token has expired.'),
		).toBeInTheDocument();
	});
});
