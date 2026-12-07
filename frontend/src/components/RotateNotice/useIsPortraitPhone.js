import { useSyncExternalStore } from 'react';

// Portrait-phone detection for RotateNotice, in its own file so other
// full-screen views (the story intros) can use exactly the same condition —
// a component file may only export components (react-refresh).

// Must match the media query in RotateNotice.css
const PORTRAIT_PHONE = '(orientation: portrait) and (max-width: 600px), (orientation: portrait) and (max-width: 1024px) and (pointer: coarse)';

function subscribe(callback) {
  const mq = window.matchMedia(PORTRAIT_PHONE);
  mq.addEventListener('change', callback);
  return () => mq.removeEventListener('change', callback);
}

function getSnapshot() {
  return window.matchMedia(PORTRAIT_PHONE).matches;
}

// True while a phone is held upright — when RotateNotice shows. Re-renders
// automatically when the device is rotated.
export function useIsPortraitPhone() {
  return useSyncExternalStore(subscribe, getSnapshot);
}
