import { CircleAlert, CircleCheck } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Toaster } from 'sonner';

// use our own colors, so toasts follow the theme
const COLORS = {
  '--normal-bg': 'var(--background)',
  '--normal-text': 'var(--text)',
  '--normal-border': 'var(--border)',
} as CSSProperties;

export function Toasts() {
  return (
    <Toaster
      position="bottom-right"
      style={COLORS}
      icons={{
        success: <CircleCheck size={18} color="var(--accent)" />,
        error: <CircleAlert size={18} color="var(--danger)" />,
      }}
    />
  );
}
