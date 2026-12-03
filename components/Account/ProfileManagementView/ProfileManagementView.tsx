'use client';

import { useState, type FormEvent } from 'react';
import { useChangePassword, useUpdateProfile } from '@/hooks/useAccount';
import { ApiClientError } from '@/services/api/api-error';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { AccountShell } from '../AccountShell/AccountShell';

export function ProfileManagementView() {
	const user = useAuthStore((state) => state.user);
	const setSession = useAuthStore((state) => state.setSession);
	const addToast = useUiStore((state) => state.addToast);

	const updateProfileMutation = useUpdateProfile();
	const changePasswordMutation = useChangePassword();

	const [firstName, setFirstName] = useState(user?.firstName ?? '');
	const [lastName, setLastName] = useState(user?.lastName ?? '');
	const [phone, setPhone] = useState(user?.phone ?? '');
	const [profileError, setProfileError] = useState<string | null>(null);

	const [currentPassword, setCurrentPassword] = useState('');
	const [newPassword, setNewPassword] = useState('');
	const [passwordError, setPasswordError] = useState<string | null>(null);

	const handleProfileSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setProfileError(null);
		if (!firstName.trim() || !lastName.trim()) {
			setProfileError('First name and last name are required.');
			return;
		}
		try {
			const updated = await updateProfileMutation.mutateAsync({
				firstName: firstName.trim(),
				lastName: lastName.trim(),
				phone: phone.trim() || undefined,
			});
			setSession(updated);
			addToast({
				title: 'Profile updated',
				description: 'Your personal details have been saved.',
				variant: 'success',
			});
		} catch (error) {
			setProfileError(
				error instanceof ApiClientError
					? error.message
					: 'Could not update profile.',
			);
		}
	};

	const handlePasswordSubmit = async (event: FormEvent<HTMLFormElement>) => {
		event.preventDefault();
		setPasswordError(null);
		if (!currentPassword || newPassword.length < 8) {
			setPasswordError(
				'Enter your current password and a new password of at least 8 characters.',
			);
			return;
		}
		try {
			await changePasswordMutation.mutateAsync({
				currentPassword,
				newPassword,
			});
			setCurrentPassword('');
			setNewPassword('');
			addToast({
				title: 'Password changed',
				description: 'Your account password has been updated.',
				variant: 'success',
			});
		} catch (error) {
			setPasswordError(
				error instanceof ApiClientError
					? error.message
					: 'Could not change password.',
			);
		}
	};

	return (
		<AccountShell
			title="Profile & Security"
			subtitle="Keep your personal information and password up to date."
		>
			<form className="sf-account-panel" onSubmit={handleProfileSubmit}>
				<h2>Personal Information</h2>
				{profileError ? (
					<p className="sf-checkout-error" role="alert">
						{profileError}
					</p>
				) : null}

				<div className="sf-account-form-grid">
					<div className="sf-account-field">
						<label htmlFor="profile-first-name">First name</label>
						<input
							id="profile-first-name"
							type="text"
							value={firstName}
							onChange={(event) =>
								setFirstName(event.target.value)
							}
						/>
					</div>
					<div className="sf-account-field">
						<label htmlFor="profile-last-name">Last name</label>
						<input
							id="profile-last-name"
							type="text"
							value={lastName}
							onChange={(event) =>
								setLastName(event.target.value)
							}
						/>
					</div>
					<div className="sf-account-field">
						<label htmlFor="profile-phone">
							Phone number (optional)
						</label>
						<input
							id="profile-phone"
							type="tel"
							value={phone}
							placeholder="+573001234567"
							onChange={(event) => setPhone(event.target.value)}
						/>
					</div>
				</div>

				<div>
					<button
						type="submit"
						className="sf-account-btn"
						disabled={updateProfileMutation.isPending}
					>
						{updateProfileMutation.isPending
							? 'Saving...'
							: 'Save Profile'}
					</button>
				</div>
			</form>

			<form className="sf-account-panel" onSubmit={handlePasswordSubmit}>
				<h2>Change Password</h2>
				{passwordError ? (
					<p className="sf-checkout-error" role="alert">
						{passwordError}
					</p>
				) : null}

				<div className="sf-account-form-grid">
					<div className="sf-account-field">
						<label htmlFor="profile-current-password">
							Current password
						</label>
						<input
							id="profile-current-password"
							type="password"
							autoComplete="current-password"
							value={currentPassword}
							onChange={(event) =>
								setCurrentPassword(event.target.value)
							}
						/>
					</div>
					<div className="sf-account-field">
						<label htmlFor="profile-new-password">
							New password
						</label>
						<input
							id="profile-new-password"
							type="password"
							autoComplete="new-password"
							value={newPassword}
							onChange={(event) =>
								setNewPassword(event.target.value)
							}
						/>
					</div>
				</div>

				<div>
					<button
						type="submit"
						className="sf-account-btn"
						disabled={changePasswordMutation.isPending}
					>
						{changePasswordMutation.isPending
							? 'Updating...'
							: 'Update Password'}
					</button>
				</div>
			</form>
		</AccountShell>
	);
}
