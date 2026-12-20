import { Link } from 'react-router';
import { Page } from '../components/Page.tsx';

export function NotFoundPage() {
  return (
    <Page title="Page not found" text="There is nothing at this address.">
      <Link to="/" viewTransition>
        Go to Home
      </Link>
    </Page>
  );
}
