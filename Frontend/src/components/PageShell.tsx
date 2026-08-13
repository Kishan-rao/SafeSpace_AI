import type { ReactNode } from 'react';

type PageShellProps = {
  children: ReactNode;
};

export function PageShell({ children }: PageShellProps) {
  return (
    <div className="page-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <img className="brand-logo" src="/new-logo.svg" alt="SafeSpace" />
          <div>
            <p className="eyebrow">SafeSpace.ai</p>
            <h1>Emotional support workspace</h1>
          </div>
        </div>
        <span className="status-pill">Private local prototype</span>
      </header>
      {children}
    </div>
  );
}
