import { useEffect, useRef } from 'react';
import './GyroscopeCursor.css';

export interface GyroscopeCursorProps {
  /** Primary arrow fill color. */
  color?: string;
  /** High-contrast outline stroke color. */
  outlineColor?: string;
  /** Rendered SVG box size in CSS pixels. */
  size?: number;
  /** Hide the native cursor on fine-pointer desktop while the custom cursor is active. */
  hideNative?: boolean;
}

const ACTIVE_CLASS = 'gyro-cursor-active';
const TEXT_CONTROL_SELECTOR =
  'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, select, [contenteditable="true"], [data-cursor="native"]';
const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], label, summary, [data-cursor="interactive"]';

/** Tip hotspot inside the 28x28 SVG viewBox — arrow points straight UP at 0deg. */
const TIP_X = 14;
const TIP_Y = 3.5;

const REST_ANGLE_DEG = -30;
const MIN_MOVE_DIST = 1.6;
const SETTLE_POS = 0.06;
const SETTLE_ANGLE = 0.06;
const SETTLE_SCALE = 0.002;

function shortestAngleDelta(fromDeg: number, toDeg: number): number {
  return ((((toDeg - fromDeg) % 360) + 540) % 360) - 180;
}

/**
 * Custom gyroscopic arrow cursor that rotates smoothly toward its instantaneous
 * travel direction while keeping its sharp tip locked onto the pointer hotspot.
 * Zero React re-renders per frame; pauses its RAF loop when settled; disabled on
 * touch devices and when prefers-reduced-motion is enabled.
 */
export function GyroscopeCursor({
  color = '#3b21ff',
  outlineColor = '#fff8fa',
  size = 28,
  hideNative = true,
}: GyroscopeCursorProps) {
  const cursorRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = cursorRef.current;
    if (!el || typeof window === 'undefined') return;

    const coarseQuery = window.matchMedia('(pointer: coarse)');
    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (coarseQuery.matches || reducedQuery.matches) return;

    const html = document.documentElement;
    const pivotX = (TIP_X / 28) * size;
    const pivotY = (TIP_Y / 28) * size;

    const state = {
      initialized: false,
      visible: false,
      overNativeControl: false,
      interactive: false,
      pressed: false,
      tx: 0,
      ty: 0,
      cx: 0,
      cy: 0,
      lastSampleX: 0,
      lastSampleY: 0,
      angle: REST_ANGLE_DEG,
      targetAngle: REST_ANGLE_DEG,
      scale: 1,
      targetScale: 1,
    };

    let rafId = 0;
    let lastTime = 0;

    const setNativeHidden = (hidden: boolean) => {
      if (!hideNative) return;
      if (hidden) html.classList.add(ACTIVE_CLASS);
      else html.classList.remove(ACTIVE_CLASS);
    };

    const applyTransform = () => {
      el.style.transform = `translate3d(${(state.cx - pivotX).toFixed(2)}px, ${(state.cy - pivotY).toFixed(2)}px, 0) rotate(${state.angle.toFixed(2)}deg) scale(${state.scale.toFixed(3)})`;
    };

    const syncVisibility = () => {
      const shouldShow = state.visible && !state.overNativeControl;
      el.dataset.visible = shouldShow ? 'true' : 'false';
      el.dataset.angle = String(Math.round(((state.angle % 360) + 360) % 360));
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min(0.05, lastTime ? (now - lastTime) / 1000 : 1 / 60);
      lastTime = now;

      const kPos = 1 - Math.exp(-34 * dt);
      const kRot = 1 - Math.exp(-20 * dt);
      const kScale = 1 - Math.exp(-24 * dt);

      state.cx += (state.tx - state.cx) * kPos;
      state.cy += (state.ty - state.cy) * kPos;

      const angleDiff = shortestAngleDelta(state.angle, state.targetAngle);
      state.angle += angleDiff * kRot;

      state.scale += (state.targetScale - state.scale) * kScale;

      applyTransform();
      el.dataset.angle = String(Math.round(((state.angle % 360) + 360) % 360));

      const stillMoving =
        Math.abs(state.tx - state.cx) > SETTLE_POS ||
        Math.abs(state.ty - state.cy) > SETTLE_POS ||
        Math.abs(angleDiff) > SETTLE_ANGLE ||
        Math.abs(state.targetScale - state.scale) > SETTLE_SCALE;

      if (stillMoving) {
        rafId = requestAnimationFrame(tick);
      } else {
        state.cx = state.tx;
        state.cy = state.ty;
        state.angle = state.targetAngle;
        state.scale = state.targetScale;
        applyTransform();
        el.dataset.angle = String(Math.round(((state.angle % 360) + 360) % 360));
        lastTime = 0;
      }
    };

    const wake = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };

    const updateTargetScale = () => {
      state.targetScale = state.pressed ? 0.84 : state.interactive ? 1.12 : 1;
    };

    const updateHoverState = (target: EventTarget | null) => {
      if (!(target instanceof Element)) {
        state.overNativeControl = false;
        state.interactive = false;
        return;
      }
      state.overNativeControl = Boolean(target.closest(TEXT_CONTROL_SELECTOR));
      state.interactive = !state.overNativeControl && Boolean(target.closest(INTERACTIVE_SELECTOR));
      updateTargetScale();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        state.visible = false;
        setNativeHidden(false);
        syncVisibility();
        return;
      }

      if (!state.initialized) {
        state.initialized = true;
        state.cx = e.clientX;
        state.cy = e.clientY;
        state.tx = e.clientX;
        state.ty = e.clientY;
        state.lastSampleX = e.clientX;
        state.lastSampleY = e.clientY;
        applyTransform();
      } else {
        state.tx = e.clientX;
        state.ty = e.clientY;
        const dx = e.clientX - state.lastSampleX;
        const dy = e.clientY - state.lastSampleY;
        if (Math.hypot(dx, dy) >= MIN_MOVE_DIST) {
          // Base SVG arrow points straight up (0deg), so +90 maps atan2(dy, dx) cleanly.
          state.targetAngle = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
          state.lastSampleX = e.clientX;
          state.lastSampleY = e.clientY;
        }
      }

      updateHoverState(e.target);
      if (!state.visible) {
        state.visible = true;
        setNativeHidden(true);
      }
      syncVisibility();
      wake();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      state.pressed = true;
      updateTargetScale();
      wake();
    };

    const onPointerUp = () => {
      state.pressed = false;
      updateTargetScale();
      wake();
    };

    const onLeave = () => {
      state.visible = false;
      state.pressed = false;
      setNativeHidden(false);
      syncVisibility();
    };

    const onMediaChange = () => {
      if (coarseQuery.matches || reducedQuery.matches) onLeave();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    window.addEventListener('pointercancel', onPointerUp, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('blur', onLeave);
    coarseQuery.addEventListener('change', onMediaChange);
    reducedQuery.addEventListener('change', onMediaChange);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      setNativeHidden(false);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('blur', onLeave);
      coarseQuery.removeEventListener('change', onMediaChange);
      reducedQuery.removeEventListener('change', onMediaChange);
    };
  }, [size, hideNative]);

  return (
    <div
      ref={cursorRef}
      className="gyro-cursor"
      data-visible="false"
      aria-hidden="true"
      style={{
        width: `${size}px`,
        height: `${size}px`,
        transformOrigin: `${(TIP_X / 28) * size}px ${(TIP_Y / 28) * size}px`,
      }}
    >
      <svg className="gyro-cursor__svg" viewBox="0 0 28 28" fill="none">
        <path
          d="M14 3.5L23.2 23.2L14 18.6L4.8 23.2L14 3.5Z"
          fill={color}
          stroke={outlineColor}
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export default GyroscopeCursor;
