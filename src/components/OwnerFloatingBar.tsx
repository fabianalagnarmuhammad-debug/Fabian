import { Eye, LogOut, PencilLine } from 'lucide-react';
import { usePortfolioAuth } from '../context/PortfolioAuthContext';
import { useToast } from '../context/ToastContext';

export function OwnerFloatingBar() {
  const {
    isVerifiedOwner,
    previewAsVisitor,
    setPreviewAsVisitor,
    openEditor,
    signOutOwner,
  } = usePortfolioAuth();
  const toast = useToast();

  // Strictly invisible to public visitors and recruiters
  if (!isVerifiedOwner || previewAsVisitor) return null;

  return (
    <div
      role="region"
      aria-label="Panel kontrol pemilik"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-1.5 p-1.5 rounded-[16px] ios-glass-modal text-slate-900 dark:text-white"
    >
      <button
        type="button"
        onClick={openEditor}
        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[11px] neu-btn-primary text-white dark:text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap"
      >
        <PencilLine className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Edit Portofolio</span>
      </button>

      <button
        type="button"
        onClick={() => {
          setPreviewAsVisitor(true);
          toast.warning(
            'Mode Pratinjau Tamu aktif',
            'Tekan Ctrl+Shift+E untuk kembali ke Mode Editor.'
          );
        }}
        title="Sembunyikan bar untuk pratinjau tampilan rekruter (tekan Ctrl+Shift+E untuk munculkan kembali)"
        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-[11px] neu-btn text-slate-700 dark:text-slate-200 text-xs font-semibold cursor-pointer whitespace-nowrap"
      >
        <Eye className="w-3.5 h-3.5 text-sky-700 dark:text-sky-400" aria-hidden="true" />
        <span className="hidden sm:inline">Pratinjau</span>
      </button>

      <button
        type="button"
        onClick={async () => {
          await signOutOwner();
          toast.success('Keluar dari Mode Pemilik');
        }}
        title="Keluar dari mode pemilik"
        aria-label="Keluar dari mode pemilik"
        className="w-8 h-8 rounded-[10px] neu-btn text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 flex items-center justify-center cursor-pointer shrink-0"
      >
        <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
