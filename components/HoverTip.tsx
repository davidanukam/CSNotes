"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

const HOVER_DELAY_MS = 700;

export function HoverTip({ label, children }: { label: string; children: React.ReactNode }) {
  const tipId = useId();
  const timer = useRef<number>(0);
  const wrapRef = useRef<HTMLSpanElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [shift, setShift] = useState(0);

  function clearTimer() {
    window.clearTimeout(timer.current);
  }

  function hide() {
    clearTimer();
    setOpen(false);
    setShift(0);
  }

  function showAfterDelay() {
    clearTimer();
    timer.current = window.setTimeout(() => setOpen(true), HOVER_DELAY_MS);
  }

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useLayoutEffect(() => {
    if (!open) return;
    const wrap = wrapRef.current;
    const tip = labelRef.current;
    if (!wrap || !tip) return;
    const pad = 8;
    const boundsEl = wrap.closest(".os-window");
    const bounds =
      boundsEl instanceof HTMLElement
        ? boundsEl.getBoundingClientRect()
        : { left: 0, right: window.innerWidth };
    const previous = tip.style.transform;
    tip.style.transform = "translateX(-50%)";
    const rect = tip.getBoundingClientRect();
    tip.style.transform = previous;
    let next = 0;
    if (rect.right > bounds.right - pad) next = bounds.right - pad - rect.right;
    if (rect.left + next < bounds.left + pad) next = bounds.left + pad - rect.left;
    setShift(next);
  }, [open, label]);

  return (
    <span
      ref={wrapRef}
      className="hover-tip"
      onMouseEnter={showAfterDelay}
      onMouseLeave={hide}
      onPointerDown={hide}
      onFocus={(event) => {
        const target = event.target;
        if (target instanceof HTMLElement && target.matches(":focus-visible")) setOpen(true);
      }}
      onBlur={hide}
    >
      {children}
      {open ? (
        <span
          ref={labelRef}
          className="hover-tip-label"
          id={tipId}
          role="tooltip"
          style={shift ? { transform: `translateX(calc(-50% + ${shift}px))` } : undefined}
        >
          {label}
        </span>
      ) : null}
    </span>
  );
}
