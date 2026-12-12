import { useEffect, useState } from 'react';
import { Lock, ShieldAlert, X } from 'lucide-react';
import { usePortfolioAuth } from '../context/PortfolioAuthContext';

export function OwnerGateModal() {
  const { gateOpen, closeGate, isVerifiedOwner, authError, signInAsOwner } = usePortfolioAuth();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (!gateOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeGate();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [gateOpen, closeGate]);

  // Never render anything in the DOM during normal browsing or when already signed in
  if (!gateOpen || isVerifiedOwner) return null;

  const handleSignIn = async () => {
    setSigningIn(true);
    try {
      await signInAsOwner();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-950/50 backdrop-blur-md flex items-center justify-center p-4 modal-backdrop-enter"
      role="dialog"
      aria-modal="true"
      aria-labelledby="owner-gate-title"
      onClick={closeGate}
    >
      <div
        className="w-full max-w-sm ios-glass-modal rounded-[20px] overflow-hidden modal-dialog-enter"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 bg-white/45 dark:bg-white/[0.04] border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-[12px] neu-btn text-sky-700 dark:text-sky-400 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="owner-gate-title"
                className="font-display text-sm font-bold text-slate-900 dark:text-slate-50"
              >
                Verifikasi Pemilik
              </h2>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">
                Akses terbatas khusus pemilik portofolio
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={closeGate}
            aria-label="Tutup"
            className="w-8 h-8 rounded-[10px] neu-btn flex items-center justify-center text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
            Masuk dengan akun Google pemilik terverifikasi untuk membuka mode edit konten. Akun lain
            akan ditolak secara otomatis di sisi server.
          </p>

          {authError && (
            <div className="p-3 rounded-[12px] bg-rose-50/90 dark:bg-rose-950/45 border border-rose-200/80 dark:border-rose-800/60 flex items-start gap-2 text-xs text-rose-700 dark:text-rose-300">
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleSignIn}
            disabled={signingIn}
            className="w-full py-2.5 px-4 rounded-[12px] neu-btn-primary text-white dark:text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-60 flex items-center justify-center gap-2"
          >
            <span>{signingIn ? 'Memverifikasi...' : 'Masuk dengan Google'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
