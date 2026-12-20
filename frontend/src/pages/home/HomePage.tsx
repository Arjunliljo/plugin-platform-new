import { Link } from 'react-router';
import { Page } from '../../components/Page.tsx';

export function HomePage() {
  return (
    <Page
      title="Home"
      text="This shell has no features of its own. Everything you can do here comes from a plugin."
    >
      <p>
        Go to <Link to="/plugins">Manage plugins</Link> to see which plugins the server found.
      </p>
    </Page>
  );
}
