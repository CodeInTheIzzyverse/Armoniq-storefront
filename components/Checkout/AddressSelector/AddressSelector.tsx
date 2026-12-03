'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, MapPin, Plus } from 'lucide-react';
import {
	createAddressSchema,
	type CreateAddressFormValues,
} from '@/lib/checkout-validation';
import { cn } from '@/lib/utils';
import { ApiClientError } from '@/services/api/api-error';
import { useCreateAddress } from '@/hooks/useCheckout';
import type { CustomerAddress } from '@/types/checkout/checkout.types';

export interface AddressSelectorProps {
	addresses: readonly CustomerAddress[];
	selectedAddressId: string;
	onSelect: (addressId: string) => void;
	onCreated?: (address: CustomerAddress) => void;
}

export function AddressSelector({
	addresses,
	selectedAddressId,
	onSelect,
	onCreated,
}: AddressSelectorProps) {
	const [showForm, setShowForm] = useState(addresses.length === 0);
	const [formError, setFormError] = useState<string | null>(null);
	const createAddressMutation = useCreateAddress();

	const {
		register,
		handleSubmit,
		reset,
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
			isDefault: addresses.length === 0,
		},
	});

	const onSubmit = async (values: CreateAddressFormValues) => {
		setFormError(null);
		try {
			const created = await createAddressMutation.mutateAsync({
				name: values.name.trim(),
				address: values.address.trim(),
				details: values.details?.trim() || undefined,
				city: values.city.trim(),
				state: values.state.trim(),
				country: values.country.trim(),
				postalCode: values.postalCode?.trim() || undefined,
				isDefault: Boolean(values.isDefault),
			});
			onSelect(created.id);
			onCreated?.(created);
			reset();
			setShowForm(false);
		} catch (error) {
			setFormError(
				error instanceof ApiClientError
					? error.message
					: 'Could not save address. Please check your details.',
			);
		}
	};

	const isFormVisible = showForm || addresses.length === 0;

	return (
		<div className="sf-checkout-block">
			<div className="sf-checkout-block__header">
				<h2 className="sf-checkout-block__title">
					<MapPin size={18} aria-hidden="true" />
					<span>Shipping Address</span>
				</h2>
				{addresses.length > 0 ? (
					<button
						type="button"
						className="sf-checkout-link-btn"
						onClick={() => setShowForm((prev) => !prev)}
					>
						<Plus size={15} aria-hidden="true" />
						<span>
							{isFormVisible ? 'Cancel new address' : 'Add new address'}
						</span>
					</button>
				) : null}
			</div>

			{addresses.length > 0 ? (
				<div
					className="sf-address-grid"
					role="radiogroup"
					aria-label="Saved shipping addresses"
				>
					{addresses.map((addr) => {
						const selected = addr.id === selectedAddressId;
						return (
							<button
								key={addr.id}
								type="button"
								role="radio"
								aria-checked={selected}
								className={cn(
									'sf-address-card',
									selected && 'sf-address-card--selected',
								)}
								onClick={() => onSelect(addr.id)}
							>
								<div className="sf-address-card__top">
									<span className="sf-address-card__name">
										{addr.name}
									</span>
									{addr.isDefault ? (
										<span className="sf-address-card__pill font-mono">
											Default
										</span>
									) : null}
									{selected ? (
										<span
											className="sf-address-card__check"
											aria-hidden="true"
										>
											<Check size={14} />
										</span>
									) : null}
								</div>
								<p className="sf-address-card__line">
									{addr.address}
									{addr.details ? `, ${addr.details}` : ''}
								</p>
								<p className="sf-address-card__meta">
									{addr.city}, {addr.state}, {addr.country}
									{addr.postalCode
										? ` · ${addr.postalCode}`
										: ''}
								</p>
							</button>
						);
					})}
				</div>
			) : null}

			{isFormVisible ? (
				<form
					className="sf-address-form"
					onSubmit={handleSubmit(onSubmit)}
					noValidate
				>
					<h3 className="sf-address-form__heading">
						New Shipping Address
					</h3>

					{formError ? (
						<p className="sf-checkout-error" role="alert">
							{formError}
						</p>
					) : null}

					<div className="sf-address-form__grid">
						<div className="sf-checkout-field">
							<label htmlFor="addr-name">Address label</label>
							<input
								id="addr-name"
								type="text"
								placeholder="Home, Studio, Office..."
								aria-invalid={Boolean(errors.name)}
								{...register('name')}
							/>
							{errors.name ? (
								<span className="sf-checkout-field__err">
									{errors.name.message}
								</span>
							) : null}
						</div>

						<div className="sf-checkout-field">
							<label htmlFor="addr-street">Street address</label>
							<input
								id="addr-street"
								type="text"
								autoComplete="street-address"
								placeholder="Calle 100 # 15-20"
								aria-invalid={Boolean(errors.address)}
								{...register('address')}
							/>
							{errors.address ? (
								<span className="sf-checkout-field__err">
									{errors.address.message}
								</span>
							) : null}
						</div>

						<div className="sf-checkout-field">
							<label htmlFor="addr-details">
								Apartment / Suite (optional)
							</label>
							<input
								id="addr-details"
								type="text"
								placeholder="Apt 501, Torre 2"
								{...register('details')}
							/>
						</div>

						<div className="sf-checkout-field">
							<label htmlFor="addr-city">City</label>
							<input
								id="addr-city"
								type="text"
								autoComplete="address-level2"
								aria-invalid={Boolean(errors.city)}
								{...register('city')}
							/>
							{errors.city ? (
								<span className="sf-checkout-field__err">
									{errors.city.message}
								</span>
							) : null}
						</div>

						<div className="sf-checkout-field">
							<label htmlFor="addr-state">
								State / Department
							</label>
							<input
								id="addr-state"
								type="text"
								autoComplete="address-level1"
								aria-invalid={Boolean(errors.state)}
								{...register('state')}
							/>
							{errors.state ? (
								<span className="sf-checkout-field__err">
									{errors.state.message}
								</span>
							) : null}
						</div>

						<div className="sf-checkout-field">
							<label htmlFor="addr-country">Country</label>
							<input
								id="addr-country"
								type="text"
								autoComplete="country-name"
								aria-invalid={Boolean(errors.country)}
								{...register('country')}
							/>
							{errors.country ? (
								<span className="sf-checkout-field__err">
									{errors.country.message}
								</span>
							) : null}
						</div>

						<div className="sf-checkout-field">
							<label htmlFor="addr-postal">
								Postal code (optional)
							</label>
							<input
								id="addr-postal"
								type="text"
								autoComplete="postal-code"
								{...register('postalCode')}
							/>
						</div>
					</div>

					<label className="sf-checkout-checkbox">
						<input type="checkbox" {...register('isDefault')} />
						<span>Set as default shipping address</span>
					</label>

					<button
						type="submit"
						className="sf-checkout-secondary-btn"
						disabled={isSubmitting || createAddressMutation.isPending}
					>
						{isSubmitting || createAddressMutation.isPending
							? 'Saving address...'
							: 'Save & Use Address'}
					</button>
				</form>
			) : null}
		</div>
	);
}
