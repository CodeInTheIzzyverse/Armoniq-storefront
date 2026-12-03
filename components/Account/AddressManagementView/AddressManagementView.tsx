'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Edit2, MapPin, Plus, Star, Trash2 } from 'lucide-react';
import {
	useDeleteAddress,
	useSetDefaultAddress,
	useUpdateAddress,
} from '@/hooks/useAccount';
import { useCreateAddress, useCustomerAddresses } from '@/hooks/useCheckout';
import {
	createAddressSchema,
	type CreateAddressFormValues,
} from '@/lib/checkout-validation';
import { accountApi } from '@/services/api/account.api';
import { useAuthStore } from '@/store/auth.store';
import { useUiStore } from '@/store/ui.store';
import { EmptyState, ErrorState, LoadingState } from '@/components/UI';
import type { CustomerAddress } from '@/types/checkout/checkout.types';
import { AccountShell } from '../AccountShell/AccountShell';
import { AddressMapPicker } from '../AddressMapPicker/AddressMapPicker';

export function AddressManagementView() {
	const authStatus = useAuthStore((state) => state.status);
	const isAuthenticated = authStatus === 'authenticated';
	const addToast = useUiStore((state) => state.addToast);

	const {
		data: addresses = [],
		isLoading,
		isError,
		refetch,
	} = useCustomerAddresses(isAuthenticated);

	const createMutation = useCreateAddress();
	const updateMutation = useUpdateAddress();
	const deleteMutation = useDeleteAddress();
	const setDefaultMutation = useSetDefaultAddress();

	const [formOpen, setFormOpen] = useState(false);
	const [editingId, setEditingId] = useState<string | null>(null);
	const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
	const [coords, setCoords] = useState<{ lat?: number; lng?: number }>({});

	const {
		register,
		handleSubmit,
		reset,
		setValue,
		formState: { errors, isSubmitting },
	} = useForm<CreateAddressFormValues>({
		resolver: zodResolver(createAddressSchema),
		defaultValues: {
			name: '',
			address: '',
			details: '',
			city: '',
			state: '',
			country: 'Colombia',
			postalCode: '',
			isDefault: false,
		},
	});

	const openCreate = () => {
		setEditingId(null);
		setCoords({});
		reset({
			name: '',
			address: '',
			details: '',
			city: '',
			state: '',
			country: 'Colombia',
			postalCode: '',
			isDefault: addresses.length === 0,
		});
		setFormOpen(true);
	};

	const openEdit = (addr: CustomerAddress) => {
		setEditingId(addr.id);
		setCoords({ lat: addr.latitude, lng: addr.longitude });
		reset({
			name: addr.name,
			address: addr.address,
			details: addr.details ?? '',
			city: addr.city,
			state: addr.state,
			country: addr.country,
			postalCode: addr.postalCode ?? '',
			isDefault: addr.isDefault,
		});
		setFormOpen(true);
	};

	const handleMapCoordinates = async (lat: number, lng: number) => {
		setCoords({ lat, lng });
		try {
			const geo = await accountApi.reverseGeocode(lat, lng);
			if (geo.address) {
				setValue('address', geo.address);
			}
			if (geo.city) {
				setValue('city', geo.city);
			}
			if (geo.state) {
				setValue('state', geo.state);
			}
			if (geo.country) {
				setValue('country', geo.country);
			}
		} catch {
			// Reverse geocode is best-effort
		}
	};

	const onSubmit = async (values: CreateAddressFormValues) => {
		const payload = {
			name: values.name.trim(),
			address: values.address.trim(),
			details: values.details?.trim() || undefined,
			city: values.city.trim(),
			state: values.state.trim(),
			country: values.country.trim(),
			postalCode: values.postalCode?.trim() || undefined,
			isDefault: Boolean(values.isDefault),
			latitude: coords.lat,
			longitude: coords.lng,
		};

		try {
			if (editingId) {
				await updateMutation.mutateAsync({ id: editingId, payload });
				addToast({
					title: 'Address updated',
					description: `${payload.name} has been updated.`,
					variant: 'success',
				});
			} else {
				await createMutation.mutateAsync(payload);
				addToast({
					title: 'Address added',
					description: `${payload.name} saved to your address book.`,
					variant: 'success',
				});
			}
			setFormOpen(false);
			setEditingId(null);
		} catch {
			addToast({
				title: 'Could not save address',
				description: 'Please verify your address fields and try again.',
				variant: 'error',
			});
		}
	};

	const handleDelete = async (id: string) => {
		try {
			await deleteMutation.mutateAsync(id);
			setConfirmDeleteId(null);
			addToast({
				title: 'Address removed',
				description: 'The shipping address has been deleted.',
				variant: 'info',
			});
		} catch {
			addToast({
				title: 'Could not delete address',
				description: 'Please try again.',
				variant: 'error',
			});
		}
	};

	const handleSetDefault = async (id: string) => {
		try {
			await setDefaultMutation.mutateAsync(id);
			addToast({
				title: 'Default address updated',
				variant: 'success',
			});
		} catch {
			addToast({
				title: 'Could not set default address',
				variant: 'error',
			});
		}
	};

	return (
		<AccountShell
			title="Saved Addresses"
			subtitle="Manage your shipping locations and map coordinates for faster checkout."
		>
			<div>
				<button
					type="button"
					className="sf-account-btn"
					onClick={openCreate}
				>
					<Plus size={16} aria-hidden="true" />
					<span>Add New Address</span>
				</button>
			</div>

			{formOpen ? (
				<form
					className="sf-account-panel"
					onSubmit={handleSubmit(onSubmit)}
					noValidate
				>
					<h2>{editingId ? 'Edit Address' : 'New Address'}</h2>
					<div className="sf-account-form-grid">
						<div className="sf-account-field">
							<label htmlFor="mgmt-name">Label</label>
							<input id="mgmt-name" {...register('name')} />
							{errors.name ? (
								<span className="sf-checkout-field__err">
									{errors.name.message}
								</span>
							) : null}
						</div>
						<div className="sf-account-field">
							<label htmlFor="mgmt-street">Street address</label>
							<input id="mgmt-street" {...register('address')} />
							{errors.address ? (
								<span className="sf-checkout-field__err">
									{errors.address.message}
								</span>
							) : null}
						</div>
						<div className="sf-account-field">
							<label htmlFor="mgmt-details">
								Details (optional)
							</label>
							<input id="mgmt-details" {...register('details')} />
						</div>
						<div className="sf-account-field">
							<label htmlFor="mgmt-city">City</label>
							<input id="mgmt-city" {...register('city')} />
							{errors.city ? (
								<span className="sf-checkout-field__err">
									{errors.city.message}
								</span>
							) : null}
						</div>
						<div className="sf-account-field">
							<label htmlFor="mgmt-state">State</label>
							<input id="mgmt-state" {...register('state')} />
							{errors.state ? (
								<span className="sf-checkout-field__err">
									{errors.state.message}
								</span>
							) : null}
						</div>
						<div className="sf-account-field">
							<label htmlFor="mgmt-country">Country</label>
							<input id="mgmt-country" {...register('country')} />
							{errors.country ? (
								<span className="sf-checkout-field__err">
									{errors.country.message}
								</span>
							) : null}
						</div>
					</div>

					<AddressMapPicker
						latitude={coords.lat}
						longitude={coords.lng}
						onCoordinatesChange={(lat, lng) => {
							void handleMapCoordinates(lat, lng);
						}}
					/>

					<div className="sf-order-row__right">
						<button
							type="submit"
							className="sf-account-btn"
							disabled={isSubmitting}
						>
							{editingId ? 'Save Changes' : 'Save Address'}
						</button>
						<button
							type="button"
							className="sf-account-btn sf-account-btn--secondary"
							onClick={() => setFormOpen(false)}
						>
							Cancel
						</button>
					</div>
				</form>
			) : null}

			{isLoading ? (
				<LoadingState variant="section" label="Loading addresses" />
			) : null}

			{!isLoading && isError ? (
				<ErrorState
					title="Unable to load addresses"
					message="Please try again."
					onRetry={() => {
						void refetch();
					}}
					homeHref=""
				/>
			) : null}

			{!isLoading && !isError && addresses.length === 0 ? (
				<EmptyState
					icon={<MapPin size={26} />}
					title="No saved addresses yet"
					description="Add your first shipping address to speed up future orders."
					actionLabel="Add Address"
					onAction={openCreate}
				/>
			) : null}

			{!isLoading && !isError && addresses.length > 0 ? (
				<div className="sf-address-mgmt-grid">
					{addresses.map((addr) => (
						<article key={addr.id} className="sf-address-mgmt-card">
							<div className="sf-order-row__right">
								<strong>{addr.name}</strong>
								{addr.isDefault ? (
									<span className="sf-status-pill sf-status-pill--completed">
										Default
									</span>
								) : null}
							</div>
							<p>
								{addr.address}
								{addr.details ? `, ${addr.details}` : ''}
								<br />
								{addr.city}, {addr.state}, {addr.country}
							</p>
							{typeof addr.latitude === 'number' &&
							typeof addr.longitude === 'number' ? (
								<p className="sf-order-row__meta font-mono">
									Pin: {addr.latitude.toFixed(4)},{' '}
									{addr.longitude.toFixed(4)}
								</p>
							) : null}

							<div className="sf-address-mgmt-card__actions">
								{!addr.isDefault ? (
									<button
										type="button"
										className="sf-account-btn sf-account-btn--secondary"
										onClick={() => {
											void handleSetDefault(addr.id);
										}}
									>
										<Star size={14} aria-hidden="true" />
										<span>Set Default</span>
									</button>
								) : null}
								<button
									type="button"
									className="sf-account-btn sf-account-btn--secondary"
									onClick={() => openEdit(addr)}
								>
									<Edit2 size={14} aria-hidden="true" />
									<span>Edit</span>
								</button>
								{confirmDeleteId === addr.id ? (
									<button
										type="button"
										className="sf-account-btn sf-account-btn--danger"
										onClick={() => {
											void handleDelete(addr.id);
										}}
									>
										Confirm Delete
									</button>
								) : (
									<button
										type="button"
										className="sf-account-btn sf-account-btn--danger"
										aria-label={`Delete ${addr.name}`}
										onClick={() =>
											setConfirmDeleteId(addr.id)
										}
									>
										<Trash2 size={14} aria-hidden="true" />
										<span>Delete</span>
									</button>
								)}
							</div>
						</article>
					))}
				</div>
			) : null}
		</AccountShell>
	);
}
