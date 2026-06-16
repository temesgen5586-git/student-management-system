/**
 * PaymentModal - Modal for processing payments.
 * - Shows student info, amount due, and payment details
 * - Supports multiple payment methods (credit card, bank transfer, mobile money)
 * - Form validation for required fields
 * - Loading state for payment processing
 * - Success/error handling with toast notifications
 */
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatCurrency } from '../../utils/helpers';
import toast from 'react-hot-toast';

const PaymentModal = ({
  isOpen,
  onClose,
  onProcessPayment,
  paymentData = null,
  isLoading = false,
}) => {
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('credit_card');
  const [reference, setReference] = useState('');
  const [notes, setNotes] = useState('');
  const modalRef = useRef(null);

  // Initialize form when paymentData changes
  useEffect(() => {
    if (isOpen && paymentData) {
      setAmount(paymentData.amount?.toString() || '');
      setMethod(paymentData.method || 'credit_card');
      setReference(paymentData.reference || '');
      setNotes(paymentData.notes || '');
    } else if (isOpen) {
      // Reset for new payment
      setAmount('');
      setMethod('credit_card');
      setReference('');
      setNotes('');
    }
  }, [isOpen, paymentData]);

  // Focus management
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        const firstInput = modalRef.current?.querySelector('input, select');
        if (firstInput) firstInput.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }

    if (!method) {
      toast.error('Please select a payment method');
      return;
    }

    const payload = {
      amount: numAmount,
      method,
      reference: reference || null,
      notes: notes || null,
      studentId: paymentData?.studentId || paymentData?.student?.id,
      invoiceId: paymentData?.invoiceId || null,
    };

    try {
      await onProcessPayment(payload);
    } catch (error) {
      toast.error(error.message || 'Payment processing failed');
    }
  };

  const studentName = paymentData?.studentName || paymentData?.student?.fullName || 'Student';
  const studentId = paymentData?.studentId || paymentData?.student?.id || '';
  const dueAmount = paymentData?.dueAmount || paymentData?.amount || 0;
  const invoiceNumber = paymentData?.invoiceNumber || '';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="bg-card rounded-2xl shadow-2xl max-w-md w-full border border-border overflow-hidden"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-border bg-secondary/20">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {paymentData?.id ? 'Update Payment' : 'Process Payment'}
              </h3>
              <button
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Student Info */}
            <div className="bg-secondary/20 rounded-xl p-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Student:</span>
                <span className="font-medium">{studentName}</span>
              </div>
              {studentId && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Student ID:</span>
                  <span className="font-medium">{studentId}</span>
                </div>
              )}
              {invoiceNumber && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Invoice:</span>
                  <span className="font-medium">#{invoiceNumber}</span>
                </div>
              )}
              {dueAmount > 0 && (
                <div className="flex justify-between text-sm border-t border-border pt-2 mt-2">
                  <span className="text-muted-foreground">Amount Due:</span>
                  <span className="font-bold text-destructive">{formatCurrency(dueAmount)}</span>
                </div>
              )}
            </div>

            {/* Amount */}
            <div>
              <label className="block text-sm font-medium mb-1">Amount ($) *</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="input-field"
                placeholder="Enter amount"
                required
              />
            </div>

            {/* Payment Method */}
            <div>
              <label className="block text-sm font-medium mb-1">Payment Method *</label>
              <select
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="input-field"
                required
              >
                <option value="credit_card">💳 Credit Card</option>
                <option value="debit_card">💳 Debit Card</option>
                <option value="bank_transfer">🏦 Bank Transfer</option>
                <option value="mobile_money">📱 Mobile Money</option>
                <option value="cash">💰 Cash</option>
                <option value="check">📄 Check</option>
              </select>
            </div>

            {/* Reference */}
            <div>
              <label className="block text-sm font-medium mb-1">Reference / Transaction ID</label>
              <input
                type="text"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
                className="input-field"
                placeholder="Transaction reference (optional)"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium mb-1">Notes</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="input-field"
                rows="2"
                placeholder="Additional notes (optional)"
              />
            </div>

            {/* Footer Actions */}
            <div className="flex gap-3 justify-end pt-4 border-t border-border">
              <button type="button" onClick={onClose} className="btn-secondary" disabled={isLoading}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block mr-2"></span>
                    Processing...
                  </>
                ) : paymentData?.id ? (
                  'Update Payment'
                ) : (
                  'Process Payment'
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default PaymentModal;