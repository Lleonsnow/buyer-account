import { useSyncExternalStore } from 'react';
import { flushSync } from 'react-dom';
import { parseStatus, type Status } from './status';

const PARAM = 'status';
const CHANGE_EVENT = 'statuschange';

function animate(update: () => void) {
  if (typeof document.startViewTransition !== 'function') {
    update();
    return;
  }
  const transition = document.startViewTransition(() => flushSync(update));
  // Быстрая повторная смена статуса прерывает анимацию, это не ошибка.
  transition.ready.catch(() => undefined);
}

function subscribe(onStoreChange: () => void) {
  const onChange = () => animate(onStoreChange);
  window.addEventListener('popstate', onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener('popstate', onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function readStatus(): Status {
  return parseStatus(new URLSearchParams(window.location.search).get(PARAM));
}

function setStatus(status: Status) {
  const url = new URL(window.location.href);
  url.searchParams.set(PARAM, status);
  window.history.pushState(null, '', url);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useStatus() {
  return [useSyncExternalStore(subscribe, readStatus), setStatus] as const;
}
