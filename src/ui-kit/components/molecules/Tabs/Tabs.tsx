"use client";

import type { KeyboardEvent, ReactNode } from "react";
import { useRef, useState } from "react";
import "./Tabs.css";

type TabItem = {
  id: string;
  label: string;
  content: ReactNode;
};

type TabsProps = {
  items: TabItem[];
  ariaLabel: string;
};

/** Keyboard navigation of the ARIA tabs pattern: the tab each key moves to. */
const TARGET_TAB: Record<string, (index: number, count: number) => number> = {
  ArrowRight: (index, count) => (index + 1) % count,
  ArrowLeft: (index, count) => (index - 1 + count) % count,
  Home: () => 0,
  End: (_, count) => count - 1,
};

export const Tabs = ({ items, ariaLabel }: TabsProps) => {
  const [activeId, setActiveId] = useState(items[0]?.id);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const focusTab = (index: number) => {
    const item = items[index];
    if (!item) return;
    tabRefs.current[item.id]?.focus();
    setActiveId(item.id);
  };

  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const target = TARGET_TAB[event.key];
    if (!target) return;
    event.preventDefault();
    focusTab(target(index, items.length));
  };

  return (
    <div className="tabs">
      <div role="tablist" aria-label={ariaLabel} className="tabs__list">
        {items.map((item, index) => (
          <button
            key={item.id}
            id={`tab-${item.id}`}
            ref={(el) => {
              tabRefs.current[item.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={item.id === activeId}
            aria-controls={`panel-${item.id}`}
            className="tabs__tab"
            onClick={() => setActiveId(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            tabIndex={item.id === activeId ? undefined : -1}
          >
            {item.label}
          </button>
        ))}
      </div>

      {items.map((item) => (
        <div
          key={item.id}
          id={`panel-${item.id}`}
          role="tabpanel"
          aria-labelledby={`tab-${item.id}`}
          hidden={item.id !== activeId}
          className="tabs__panel"
          tabIndex={item.id === activeId ? 0 : -1}
        >
          {item.content}
        </div>
      ))}
    </div>
  );
};
