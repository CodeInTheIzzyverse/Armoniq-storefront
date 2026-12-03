import type { ReactNode } from 'react';
import { Music2 } from 'lucide-react';
import { BRAND } from '@/constants/brand';
import { Section } from '@/components/Layout';
import './AuthForms.scss';

export interface AuthCardShellProps {
	eyebrow?: string;
	title: string;
	subtitle: string;
	children: ReactNode;
	footer?: ReactNode;
}

export function AuthCardShell({
	eyebrow = BRAND.name,
	title,
	subtitle,
	children,
	footer,
}: AuthCardShellProps) {
	return (
		<Section containerSize="narrow" variant="compact">
			<div className="sf-auth-card animate-fade-up">
				<div className="sf-auth-card__accent" aria-hidden="true" />
				<div className="sf-auth-card__header">
					<span className="sf-auth-card__badge font-mono">
						<Music2 size={14} aria-hidden="true" />
						<span>{eyebrow}</span>
					</span>
					<h1 className="sf-auth-card__title">{title}</h1>
					<p className="sf-auth-card__subtitle">{subtitle}</p>
				</div>

				<div className="sf-auth-card__body">{children}</div>

				{footer ? (
					<div className="sf-auth-card__footer">{footer}</div>
				) : null}
			</div>
		</Section>
	);
}
