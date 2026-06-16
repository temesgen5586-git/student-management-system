/**
 * ConfirmModal - Reusable confirmation dialog.
 * Used for delete, approve, reject, or any confirm/cancel actions.
 * - Different styles for warning, danger, info, success
 * - Animated with Framer Motion
 * - Backdrop blur overlay
 * - Keyboard support (Enter to confirm, Escape to cancel)
 */
import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm',
  message = 'Are you sure?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning', // warning, danger, info, success
  isLoading = false,
}) => {
  const confirmButtonRef = useRef(null);
  const cancelButtonRef = useRef(null);

  // Focus management and keyboard support
  useEffect(() => {
    if (isOpen) {
      // Focus the confirm button by default for danger/warning, cancel for info/success
      if (type === 'danger' || type === 'warning') {
        confirmButtonRef.current?.focus();
      } else {
        cancelButtonRef.current?.focus();
      }

      // Escape key to close
      const handleEscape = (e) => {
        if (e.key === 'Escape') onClose();
      };
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen, onClose, type]);

  if (!isOpen) return null;

  const typeStyles = {
    warning: {
      icon: '⚠️',
      buttonClass: 'btn-danger',
      iconBg: 'bg-yellow-100 dark:bg-yellow-900/30',
      iconColor: 'text-yellow-600 dark:text-yellow-400',
    },
    danger: {
      icon: '🚨',
      buttonClass: 'btn-danger',
      iconBg: 'bg-red-100 dark:bg-red-900/30',
      iconColor: 'text-red-600 dark:text-red-400',
    },
    info: {
      icon: 'ℹ️',
      buttonClass: 'btn-primary',
      iconBg: 'bg-blue-100 dark:bg-blue-900/30',
      iconColor: 'text-blue-600 dark:text-blue-400',
    },
    success: {
      icon: '✅',
      buttonClass: 'btn-primary',
      iconBg: 'bg-green-100 dark:bg-green-900/30',
      iconColor: 'text-green-600 dark:text-green-400',
    },
  };

  const style = typeStyles[type] || typeStyles.info;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="bg-card rounded-2xl shadow-2xl max-w-md w-full border border-border overflow-hidden"
        >
          <div className="p-6">
            <div className="flex items-start gap-4">
              <div className={`flex-shrink-0 w-12 h-12 rounded-full ${style.iconBg} flex items-center justify-center text-2xl`}>
                {style.icon}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-lg font-semibold">{title}</h3>
                <p className="text-muted-foreground text-sm mt-1">{message}</p>
              </div>
            </div>
          </div>

          <div className="flex gap-3 justify-end px-6 py-4 bg-secondary/20 border-t border-border">
            <button
              ref={cancelButtonRef}
              onClick={onClose}
              className="btn-secondary"
              disabled={isLoading}
            >
              {cancelText}
            </button>
            <button
              ref={confirmButtonRef}
              onClick={onConfirm}
              className={style.buttonClass}
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block mr-2"></span>
                  Processing...
                </>
              ) : (
                confirmText
              )}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ConfirmModal;