import { useState, useEffect, Suspense, lazy } from "react";

export function App() {
  const params = new URLSearchParams(window.location.search);
  const componentPath = params.get("component");
  const theme = params.get("theme") ?? "light";
  const wrapperPath = params.get("wrapper");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  if (!componentPath) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-background text-text-primary">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">App Factory Preview Harness</h1>
          <p className="text-text-secondary">
            Add <code className="bg-surface px-2 py-1 rounded">?component=path/to/component</code> to preview
          </p>
        </div>
      </div>
    );
  }

  // Dynamic import — Vite handles this with glob imports or configured aliases
  const Component = lazy(() => import(/* @vite-ignore */ componentPath));

  // Optional wrapper (skin)
  const Wrapper = wrapperPath
    ? lazy(() => import(/* @vite-ignore */ wrapperPath))
    : null;

  const content = (
    <Suspense fallback={<div className="p-8 text-text-secondary">Loading component...</div>}>
      <Component />
    </Suspense>
  );

  return (
    <div className="min-h-screen bg-background" data-testid="harness-root">
      {Wrapper ? (
        <Suspense fallback={content}>
          <Wrapper>{content}</Wrapper>
        </Suspense>
      ) : (
        content
      )}
    </div>
  );
}
