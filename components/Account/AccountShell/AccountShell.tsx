'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
	Heart,
	LayoutDashboard,
	Lock,
	LogOut,
	MapPin,
	Package,
	User,
} from 'lucide-react';
import { STORE_ROUTES } from '@/constants/routes';
import { useAuthActions } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/auth.store';
import { Section } from '@/components/Layout';
import { EmptyState } from '@/components/UI';
import './Account.scss';

const ACCOUNT_NAV = [
	{
		id: 'overview',
		label: 'Overview',
		href: STORE_ROUTES.ACCOUNT,
		icon: LayoutDashboard,
	},
	{
		id: 'orders',
		label: 'Orders',
		href: STORE_ROUTES.ACCOUNT_ORDERS,
		icon: Package,
	},
	{
		id: 'addresses',
		label: 'Addresses',
		href: STORE_ROUTES.ACCOUNT_ADDRESSES,
		icon: MapPin,
	},
	{
		id: 'profile',
		label: 'Profile',
		href: STORE_ROUTES.ACCOUNT_PROFILE,
		icon: User,
	},
	{
		id: 'favorites',
		label: 'Favorites',
		href: STORE_ROUTES.ACCOUNT_FAVORITES,
		icon: Heart,
	},
] as const;

export interface AccountShellProps {
	title: string;
	subtitle?: string;
	children: ReactNode;
}

export function AccountShell({
	title,
	subtitle,
	children,
}: AccountShellProps) {
	const pathname = usePathname() ?? STORE_ROUTES.ACCOUNT;
	const router = useRouter();
	const { logout } = useAuthActions();

	const authStatus = useAuthStore((state) => state.status);
	const authUser = useAuthStore((state) => state.user);
	const isAuthenticated = authStatus === 'authenticated' && Boolean(authUser);

	if (!isAuthenticated) {
		return (
			<Section containerSize="narrow" variant="compact">
				<EmptyState
					icon={<Lock size={26} />}
					title="Sign in to access your account"
					description="Manage your Armoniq orders, saved shipping addresses, profile, and favorites."
					actionLabel="Sign in"
					actionHref={`${STORE_ROUTES.LOGIN}?next=${encodeURIComponent(pathname)}`}
					secondaryLabel="Create Account"
					secondaryHref={STORE_ROUTES.REGISTER}
				/>
			</Section>
		);
	}

	const handleLogout = async () => {
		await logout();
		router.push(STORE_ROUTES.HOME);
	};

	return (
		<Section containerSize="wide" variant="compact">
			<div className="sf-account-layout">
				<aside className="sf-account-sidebar">
					<div className="sf-account-user">
						<span
							className="sf-account-user__avatar"
							aria-hidden="true"
						>
							{authUser?.firstName.charAt(0).toUpperCase()}
						</span>
						<div className="sf-account-user__info">
							<p className="sf-account-user__name">
								{authUser?.firstName} {authUser?.lastName}
							</p>
							<p className="sf-account-user__email">
								{authUser?.email}
							</p>
						</div>
					</div>

					<nav className="sf-account-nav" aria-label="Account">
						<ul>
							{ACCOUNT_NAV.map((item) => {
								const Icon = item.icon;
								const isActive =
									item.href === STORE_ROUTES.ACCOUNT
										? pathname === STORE_ROUTES.ACCOUNT
										: pathname === item.href ||
											pathname.startsWith(
												`${item.href}/`,
											);
								return (
									<li key={item.id}>
										<Link
											href={item.href}
											className="sf-account-nav__link"
											aria-current={
												isActive ? 'page' : undefined
											}
										>
											<Icon
												size={16}
												aria-hidden="true"
											/>
											<span>{item.label}</span>
										</Link>
									</li>
								);
							})}
						</ul>
					</nav>

					<button
						type="button"
						className="sf-account-logout"
						onClick={() => {
							void handleLogout();
						}}
					>
						<LogOut size={16} aria-hidden="true" />
						<span>Sign out</span>
					</button>
				</aside>

				<div className="sf-account-content">
					<header className="sf-account-header">
						<h1>{title}</h1>
						{subtitle ? <p>{subtitle}</p> : null}
					</header>
					{children}
				</div>
			</div>
		</Section>
	);
}
