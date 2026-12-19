import React, { useRef } from 'react';
import { cx } from './cx';

export interface TabItem<T extends string> {
  id: T;
  label: React.ReactNode;
  count?: number;
}

interface TabsProps<T extends string> {
  /** Base id shared with the matching <TabPanel tabsId=...>. */
  id: string;
  items: ReadonlyArray<TabItem<T>>;
  value: T;
  onChange: (value: T) => void;
  'aria-label': string;
  /** Stretch tabs to fill the container width. */
  block?: boolean;
  className?: string;
}

export const tabId = (base: string, value: string) => `${base}-tab-${value}`;
export const panelId = (base: string, value: string) => `${base}-panel-${value}`;

/**
 * Accessible segmented tabs (WAI-ARIA tabs pattern, automatic activation):
 * Arrow keys / Home / End move between tabs; only the active tab is in the tab order.
 */
export function Tabs<T extends string>({
  id,
  items,
  value,
  onChange,
  block,
  className,
  ...aria
}: TabsProps<T>) {
  const listRef = useRef<HTMLDivElement>(null);

  const focusTab = (index: number) => {
    const next = items[(index + items.length) % items.length];
    onChange(next.id);
    const el = listRef.current?.querySelector<HTMLButtonElement>(`#${CSS.escape(tabId(id, next.id))}`);
    el?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const current = items.findIndex((t) => t.id === value);
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault();
        focusTab(current + 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        focusTab(current - 1);
        break;
      case 'Home':
        e.preventDefault();
        focusTab(0);
        break;
      case 'End':
        e.preventDefault();
        focusTab(items.length - 1);
        break;
    }
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={aria['aria-label']}
      className={cx('sub-tabs', block && 'sub-tabs--block', className)}
      onKeyDown={onKeyDown}
    >
      {items.map((item) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            id={tabId(id, item.id)}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={panelId(id, item.id)}
            tabIndex={selected ? 0 : -1}
            className={cx('sub-tab', selected && 'active')}
            onClick={() => onChange(item.id)}
          >
            {item.label}
            {item.count !== undefined && <span className="sub-tab__count">{item.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

interface TabPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  tabsId: string;
  value: string;
}

export function TabPanel({ tabsId, value, className, children, ...rest }: TabPanelProps) {
  return (
    <div
      {...rest}
      role="tabpanel"
      id={panelId(tabsId, value)}
      aria-labelledby={tabId(tabsId, value)}
      tabIndex={0}
      className={cx('tab-panel', 'fade-in', className)}
    >
      {children}
    </div>
  );
}
