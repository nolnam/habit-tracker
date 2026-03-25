import Modal from './Modal';

interface ConfirmModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  danger?: boolean;
}

export default function ConfirmModal({ open, onClose, onConfirm, title, message, confirmText = '확인', danger }: ConfirmModalProps) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-sm mb-6" style={{ color: 'var(--text-secondary)' }}>{message}</p>
      <div className="flex gap-3 justify-end">
        <button onClick={onClose}
          className="px-4 py-2 rounded-lg text-sm border cursor-pointer"
          style={{ background: 'transparent', color: 'var(--text)', borderColor: 'var(--border)' }}>
          취소
        </button>
        <button onClick={() => { onConfirm(); onClose(); }}
          className="px-4 py-2 rounded-lg text-sm border-0 text-white cursor-pointer"
          style={{ background: danger ? '#ef4444' : '#22c55e' }}>
          {confirmText}
        </button>
      </div>
    </Modal>
  );
}
