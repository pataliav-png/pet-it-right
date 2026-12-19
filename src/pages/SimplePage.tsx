import React from 'react';
import { usePageTitle } from '../utils/usePageTitle';

/** Wraps an existing feature component with a page title. */
export default function SimplePage({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  usePageTitle(title, description);
  return <>{children}</>;
}
