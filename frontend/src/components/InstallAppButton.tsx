'use client';

import React, { useEffect, useState } from 'react';
import {
  Download,
  X,
  Share,
  PlusSquare,
  Monitor,
  Smartphone,
  CheckCircle2,
} from 'lucide-react';
import type { BeforeInstallPromptEvent } from './PwaRegistrar';

interface InstallAppButtonProps {
  onInstalled?: (message: string) => void;
}

export function InstallAppButton({ onInstalled }: InstallAppButtonProps) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [isIos, setIsIos] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) {
      setIsInstalled(true);
      return;
    }

    const ua = window.navigator.userAgent;
    const iosDevice = /iPad|iPhone|iPod/.test(ua) || (ua.includes('Mac') && 'ontouchend' in document);
    setIsIos(iosDevice);

    if (window.__deferredPwaPrompt) {
      setDeferredPrompt(window.__deferredPwaPrompt);
    }

    const onPromptAvailable = () => {
      if (window.__deferredPwaPrompt) {
        setDeferredPrompt(window.__deferredPwaPrompt);
      }
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsInstalled(true);
      setShowGuideModal(false);
      onInstalled?.('Tuition Agent installed on your device. Launch it anytime from your home screen or app launcher.');
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowGuideModal(false);
      }
    };

    window.addEventListener('pwa-prompt-available', onPromptAvailable);
    window.addEventListener('pwa-app-installed', onAppInstalled);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('pwa-prompt-available', onPromptAvailable);
      window.removeEventListener('pwa-app-installed', onAppInstalled);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [onInstalled]);

  if (isInstalled) {
    return null;
  }

  const handleInstallClick = async () => {
    const promptEvent = deferredPrompt || window.__deferredPwaPrompt || null;
    if (promptEvent) {
      setInstalling(true);
      try {
        await promptEvent.prompt();
        const choice = await promptEvent.userChoice;
        if (choice.outcome === 'accepted') {
          window.__deferredPwaPrompt = null;
          setDeferredPrompt(null);
          setIsInstalled(true);
          onInstalled?.('Tuition Agent is installing on your device.');
        }
      } catch {
        setShowGuideModal(true);
      } finally {
        setInstalling(false);
      }
      return;
    }
    setShowGuideModal(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleInstallClick}
        disabled={installing}
        aria-label="Install Tuition Agent app"
        title="Install as a standalone desktop or mobile app"
        className="h-9 px-3 rounded-lg bg-[#ECEFF4] hover:bg-[#E2E8F0] border border-[#111827]/[0.08] text-[#111827] text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 shrink-0 whitespace-nowrap disabled:opacity-60"
        id="install-app-trigger"
      >
        <Download className="w-4 h-4 text-[#0F766E]" strokeWidth={1.5} />
        <span className="hidden sm:inline">{installing ? 'Installing...' : 'Install app'}</span>
      </button>

      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 bg-[#111827]/45 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="install-app-modal-title"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full max-w-md bg-white border border-[#111827]/[0.1] rounded-2xl shadow-[0_16px_48px_rgba(17,24,39,0.16)] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-4 border-b border-[#111827]/[0.08] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-[#111827] flex items-center justify-center shrink-0">
                  <span className="w-3 h-3 rounded-full bg-[#0F766E] ring-2 ring-white" />
                </div>
                <div>
                  <h2 id="install-app-modal-title" className="text-sm font-semibold text-[#111827]">
                    Install Tuition Agent
                  </h2>
                  <p className="text-xs text-[#4B5565]">
                    Run as a fast, standalone app on desktop or mobile
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                aria-label="Close install guide"
                className="p-1.5 rounded-lg text-[#4B5565] hover:text-[#111827] hover:bg-[#ECEFF4] transition-colors"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-sm text-[#111827]">
              {isIos ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#0F766E]">
                    <Smartphone className="w-4 h-4" strokeWidth={1.5} />
                    <span>iPhone / iPad (Safari)</span>
                  </div>
                  <ol className="space-y-2.5 text-xs text-[#374151] leading-relaxed">
                    <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F5F7FA] border border-[#111827]/[0.06]">
                      <Share className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" strokeWidth={1.5} />
                      <span>
                        1. Tap the <strong>Share</strong> button in the Safari toolbar.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#F5F7FA] border border-[#111827]/[0.06]">
                      <PlusSquare className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" strokeWidth={1.5} />
                      <span>
                        2. Scroll down and tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                      </span>
                    </li>
                  </ol>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-[#0F766E]">
                    <Monitor className="w-4 h-4" strokeWidth={1.5} />
                    <span>Desktop &amp; Android (Chrome, Edge, Brave)</span>
                  </div>
                  <ol className="space-y-2.5 text-xs text-[#374151] leading-relaxed">
                    <li className="p-2.5 rounded-lg bg-[#F5F7FA] border border-[#111827]/[0.06]">
                      1. Click the <strong>Install</strong> icon on the right side of your browser address bar, or open the browser menu (<strong>...</strong>).
                    </li>
                    <li className="p-2.5 rounded-lg bg-[#F5F7FA] border border-[#111827]/[0.06]">
                      2. Choose <strong>Install Tuition Agent</strong> (or <strong>Add to Home screen</strong> on mobile) and confirm.
                    </li>
                  </ol>
                </div>
              )}

              <div className="flex items-center gap-2 text-xs text-[#4B5565] pt-1">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" strokeWidth={1.5} />
                <span>Opens in its own window with offline fallback and quick corridor shortcuts.</span>
              </div>
            </div>

            <div className="px-5 py-3.5 bg-[#F5F7FA] border-t border-[#111827]/[0.08] flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="h-9 px-4 rounded-lg bg-[#0F766E] hover:bg-[#115E59] text-white text-xs font-medium transition-colors"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
