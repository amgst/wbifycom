import { useSyncExternalStore } from 'react';

// Chrome's install event; not in TypeScript's DOM types.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
}

// 'prompt': the browser can show its install dialog.
// 'ios':    Safari has no dialog, so the user needs instructions.
// 'none':   already installed, or the browser can't install.
export type InstallMode = 'prompt' | 'ios' | 'none';

let deferred: BeforeInstallPromptEvent | null = null;
let installed = false;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(listener => listener());

// The event fires once, often before the menu is opened, so listen from load.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    deferred = event as BeforeInstallPromptEvent;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    installed = true;
    notify();
  });
}

function getMode(): InstallMode {
  if (installed || window.matchMedia('(display-mode: standalone)').matches) return 'none';
  if (deferred) return 'prompt';
  // iPadOS reports itself as a Mac, but only iPads have a touch screen.
  const isIos = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1);
  return isIos ? 'ios' : 'none';
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export const useInstallMode = (): InstallMode =>
  useSyncExternalStore(subscribe, getMode, () => 'none');

export async function promptInstall() {
  const event = deferred;
  if (!event) return;
  // Each event can only be used once.
  deferred = null;
  await event.prompt();
  notify();
}
