import { Page } from '../components/Page.tsx';

export function LoadError({ message }: { message: string }) {
  return (
    <Page title="The plugins could not be loaded" text={message}>
      <button onClick={() => window.location.reload()}>Try again</button>
    </Page>
  );
}
