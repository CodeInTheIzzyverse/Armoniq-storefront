'use client';

import { APIProvider, Map, Marker } from '@vis.gl/react-google-maps';
import { MapPin } from 'lucide-react';
import { getGoogleMapsConfig } from '@/lib/env';

export interface AddressMapPickerProps {
	latitude?: number;
	longitude?: number;
	onCoordinatesChange: (lat: number, lng: number) => void;
}

const DEFAULT_CENTER = { lat: 4.60971, lng: -74.08175 };

export function AddressMapPicker({
	latitude,
	longitude,
	onCoordinatesChange,
}: AddressMapPickerProps) {
	const mapsConfig = getGoogleMapsConfig();
	const hasCoords =
		typeof latitude === 'number' &&
		typeof longitude === 'number' &&
		Number.isFinite(latitude) &&
		Number.isFinite(longitude);

	const center = hasCoords
		? { lat: latitude, lng: longitude }
		: DEFAULT_CENTER;

	return (
		<div className="sf-map-box">
			<div className="sf-order-row__right">
				<strong>
					<MapPin size={15} aria-hidden="true" /> Location Pin
					(Optional)
				</strong>
				<button
					type="button"
					className="sf-account-btn sf-account-btn--secondary"
					onClick={() =>
						onCoordinatesChange(
							DEFAULT_CENTER.lat,
							DEFAULT_CENTER.lng,
						)
					}
				>
					Use Bogotá Center Pin
				</button>
			</div>

			{mapsConfig.isConfigured ? (
				<div className="sf-map-canvas">
					<APIProvider apiKey={mapsConfig.apiKey}>
						<Map
							defaultCenter={center}
							defaultZoom={13}
							gestureHandling="greedy"
							onClick={(event) => {
								const latLng = event.detail.latLng;
								if (latLng) {
									onCoordinatesChange(
										Number(latLng.lat.toFixed(6)),
										Number(latLng.lng.toFixed(6)),
									);
								}
							}}
						>
							{hasCoords ? <Marker position={center} /> : null}
						</Map>
					</APIProvider>
				</div>
			) : null}

			<div className="sf-map-coords">
				<div className="sf-account-field">
					<label htmlFor="map-latitude">Latitude</label>
					<input
						id="map-latitude"
						type="number"
						step="0.00001"
						value={hasCoords ? latitude : ''}
						onChange={(event) => {
							const nextLat = Number(event.target.value);
							if (Number.isFinite(nextLat)) {
								onCoordinatesChange(
									nextLat,
									hasCoords ? longitude : DEFAULT_CENTER.lng,
								);
							}
						}}
						placeholder="4.60971"
					/>
				</div>
				<div className="sf-account-field">
					<label htmlFor="map-longitude">Longitude</label>
					<input
						id="map-longitude"
						type="number"
						step="0.00001"
						value={hasCoords ? longitude : ''}
						onChange={(event) => {
							const nextLng = Number(event.target.value);
							if (Number.isFinite(nextLng)) {
								onCoordinatesChange(
									hasCoords ? latitude : DEFAULT_CENTER.lat,
									nextLng,
								);
							}
						}}
						placeholder="-74.08175"
					/>
				</div>
			</div>
		</div>
	);
}
