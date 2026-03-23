import { useEffect } from 'react';
import { ExclamationTriangleIcon, TrashIcon, XMarkIcon } from '@heroicons/react/24/outline';

/**
 * ConfirmDialog — In-app replacement for window.confirm()
 *
 * Usage:
 *   const [confirm, setConfirm] = useState(null);
 *   // trigger: setConfirm({ title, message, onConfirm })
 *   <ConfirmDialog config={confirm} onClose={() => setConfirm(null)} />
 */
export default function ConfirmDialog({ config, onClose }) {
    // Close on Escape key
    useEffect(() => {
        if (!config) return;
        const handler = (e) => { if (e.key === 'Escape') onClose(); };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [config, onClose]);

    if (!config) return null;

    const {
        title = 'Are you sure?',
        message = 'This action cannot be undone.',
        confirmLabel = 'Delete',
        cancelLabel = 'Cancel',
        variant = 'danger', // 'danger' | 'warning'
        onConfirm
    } = config;

    const handleConfirm = () => {
        onConfirm?.();
        onClose();
    };

    const btnClass = variant === 'danger'
        ? 'bg-red-500 hover:bg-red-600 text-white'
        : 'bg-orange-500 hover:bg-orange-600 text-white';

    const iconBg = variant === 'danger' ? 'bg-red-500/10' : 'bg-orange-500/10';
    const iconColor = variant === 'danger' ? 'text-red-400' : 'text-orange-400';

    return (
        <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative bg-[#161B22] border border-white/10 rounded-2xl shadow-2xl w-full max-w-sm mx-4 p-6 animate-in"
                style={{ animation: 'dialogIn 0.15s ease-out' }}
                onClick={e => e.stopPropagation()}
            >
                {/* Close button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-500 hover:text-gray-300 transition-colors"
                >
                    <XMarkIcon className="w-4 h-4" />
                </button>

                {/* Icon */}
                <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center mb-4`}>
                    {variant === 'danger'
                        ? <TrashIcon className={`w-6 h-6 ${iconColor}`} />
                        : <ExclamationTriangleIcon className={`w-6 h-6 ${iconColor}`} />
                    }
                </div>

                {/* Content */}
                <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed mb-6">{message}</p>

                {/* Actions */}
                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        className="flex-1 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 hover:text-white text-sm font-medium transition-all"
                    >
                        {cancelLabel}
                    </button>
                    <button
                        onClick={handleConfirm}
                        className={`flex-1 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${btnClass}`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>

            <style jsx>{`
                @keyframes dialogIn {
                    from { opacity: 0; transform: scale(0.95) translateY(8px); }
                    to   { opacity: 1; transform: scale(1)    translateY(0);   }
                }
            `}</style>
        </div>
    );
}
