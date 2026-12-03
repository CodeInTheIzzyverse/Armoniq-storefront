export type ThemeMode = 'system' | 'light' | 'dark';

export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ToastMessage {
	id: string;
	title: string;
	description?: string;
	variant: ToastVariant;
}
