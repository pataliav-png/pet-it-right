import { ArrowRight, PawPrint } from 'lucide-react';
import { ButtonLink } from '../components/ui';
import { ROUTES } from '../routes';
import { usePageTitle } from '../utils/usePageTitle';

export default function NotFoundPage({ title = 'Page not found', message }: { title?: string; message?: string }) {
  usePageTitle(title);
  return (
    <div className="page not-found fade-in">
      <div className="empty-state__icon">
        <PawPrint size={22} aria-hidden />
      </div>
      <h1 className="not-found__title">{title}</h1>
      <p className="not-found__text">
        {message ?? 'This trail went cold. The page may have moved, or the link might be mistyped.'}
      </p>
      <div className="hero-actions-row" style={{ justifyContent: 'center' }}>
        <ButtonLink to={ROUTES.home}>Go home</ButtonLink>
        <ButtonLink to={ROUTES.pets} variant="outline">
          Explore pets <ArrowRight size={15} aria-hidden />
        </ButtonLink>
      </div>
    </div>
  );
}
