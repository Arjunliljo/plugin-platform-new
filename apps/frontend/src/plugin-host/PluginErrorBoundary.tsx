import { Component, type ReactNode } from 'react';

interface Props {
  pluginName: string;
  children: ReactNode;
}

interface State {
  error: Error | null;
}

// Error boundaries still have to be classes in React.
export class PluginErrorBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <section role="alert">
        <h2>{this.props.pluginName} stopped working</h2>
        <p>The rest of the application is not affected. The error was: {error.message}</p>
        {/* A full reload, because React and the browser remember a page that could not be loaded. */}
        <button onClick={() => window.location.reload()}>Try again</button>
      </section>
    );
  }
}
