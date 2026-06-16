/**
 * Reusable confirmation dialog modal.
 * - Used for delete, approve, reject, or any confirm/cancel actions
 * - Different styles for warning, danger, info, success
 * - Animated with Framer Motion
 * - Backdrop blur overlay
 */
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ConfirmDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirm',
  message = 'Are you sure?',
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'warning', // warning, danger, info, success
}) => {
  if (!isOpen) return null;

  const typeStyles = {
    warning: { icon: '⚠️', buttonClass: 'btn-danger' },
    danger: { icon: '🚨', buttonClass: 'btn-danger' },
    info: { icon: 'ℹ️', buttonClass: 'btn-primary' },
    success: { icon: '✅', buttonClass: 'btn-primary' },
  };

  const style = typeStyles[type] || typeStyles.info;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-card rounded-2xl shadow-2xl max-w-md w-full mx-4 p-6 border border-border"
        >
          <div className="text-center">
            <div className="text-4xl mb-3">{style.icon}</div>
            <h3 className="text-lg font-semibold mb-2">{title}</h3>
            <p className="text-muted-foreground text-sm mb-6">{message}</p>
            <div className="flex gap-3 justify-center">
              <button onClick={onClose} className="btn-secondary">
                {cancelText}
              </button>
              <button onClick={onConfirm} className={style.buttonClass}>
                {confirmText}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ConfirmDialog;