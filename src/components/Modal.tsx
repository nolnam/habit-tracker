import type { ReactNode } from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}

export default function Modal({ open, onClose, title, children }: ModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      onClick={onClose}>
      <div className="absolute inset-0 bg-black/50" />
      <div className="relative rounded-xl shadow-xl p-6 w-full max-w-md animate-fade-in max-h-[90vh] overflow-y-auto"
        style={{ background: 'var(--bg-card)', color: 'var(--text)' }}
        onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">{title}</h2>
          <button onClick={onClose} className="text-2xl leading-none cursor-pointer border-0 bg-transparent"
            style={{ color: 'var(--text-secondary)' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  );
}
