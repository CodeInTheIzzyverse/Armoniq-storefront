import { API_ENDPOINTS } from '@/constants/routes';
import type {
	CustomerUser,
	LoginCredentials,
	LoginResponse,
	RegisterPayload,
} from '@/types/auth/auth.types';
import { apiClient } from './client';

export interface AuthMessageResponse {
	message: string;
}

export interface RegisterResponse extends CustomerUser {
	message: string;
}

export interface ResetPasswordPayload {
	userId: string;
	token: string;
	newPassword: string;
}

export const authApi = {
	async login(credentials: LoginCredentials): Promise<LoginResponse> {
		const { data } = await apiClient.post<LoginResponse>(
			API_ENDPOINTS.AUTH.LOGIN,
			credentials,
		);
		return data;
	},

	async register(payload: RegisterPayload): Promise<RegisterResponse> {
		const { data } = await apiClient.post<RegisterResponse>(
			API_ENDPOINTS.AUTH.REGISTER,
			payload,
		);
		return data;
	},

	async logout(): Promise<AuthMessageResponse> {
		const { data } = await apiClient.post<AuthMessageResponse>(
			API_ENDPOINTS.AUTH.LOGOUT,
		);
		return data;
	},

	async refresh(): Promise<LoginResponse> {
		const { data } = await apiClient.post<LoginResponse>(
			API_ENDPOINTS.AUTH.REFRESH,
		);
		return data;
	},

	async getMe(): Promise<CustomerUser> {
		const { data } = await apiClient.get<CustomerUser>(
			API_ENDPOINTS.USERS.ME,
		);
		return data;
	},

	async verifyEmail(
		token: string,
		userId: string,
	): Promise<AuthMessageResponse> {
		const { data } = await apiClient.post<AuthMessageResponse>(
			API_ENDPOINTS.AUTH.VERIFY_EMAIL,
			undefined,
			{ params: { token, userId } },
		);
		return data;
	},

	async resendVerification(email: string): Promise<AuthMessageResponse> {
		const { data } = await apiClient.post<AuthMessageResponse>(
			API_ENDPOINTS.AUTH.RESEND_VERIFICATION,
			{ email },
		);
		return data;
	},

	async forgotPassword(email: string): Promise<AuthMessageResponse> {
		const { data } = await apiClient.post<AuthMessageResponse>(
			API_ENDPOINTS.AUTH.FORGOT_PASSWORD,
			{ email },
		);
		return data;
	},

	async resetPassword(
		payload: ResetPasswordPayload,
	): Promise<AuthMessageResponse> {
		const { data } = await apiClient.post<AuthMessageResponse>(
			API_ENDPOINTS.AUTH.RESET_PASSWORD,
			payload,
		);
		return data;
	},
};
