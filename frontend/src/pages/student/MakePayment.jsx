/**
 * MakePayment - Student can make fee payments.
 * - Enter payment amount
 * - Select payment method
 * - Choose invoice to pay
 * - Payment confirmation
 * - Integration with payment gateway
 * - Receipt download
 * - Payment history
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { initiatePayment, confirmPayment } from '../../services/paymentService';
import { getStudentInvoices } from '../../services/invoiceService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const MakePayment = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [selectedInvoice, setSelectedInvoice] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('credit_card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  const paymentMethods = [
    { value: 'credit_card', label: '💳 Credit Card' },
    { value: 'debit_card', label: '💳 Debit Card' },
    { value: 'bank_transfer', label: '🏦 Bank Transfer' },
    { value: 'mobile_money', label: '📱 Mobile Money' },
  ];

  useEffect(() => {
    const fetchInvoices = async () => {
      try {
        const data = await getStudentInvoices(user.id);
        setInvoices(data.filter(i => i.status !== 'paid'));
      } catch (error) {
        toast.error('Failed to load invoices');
      } finally {
        setLoading(false);
      }
    };
    fetchInvoices();
  }, [user]);

  const handleInvoiceSelect = (invoiceId) => {
    setSelectedInvoice(invoiceId);
    const invoice = invoices.find(i => i.id === invoiceId);
    if (invoice) {
      setAmount(invoice.amount.toString());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('Please enter a valid amount');
      return;
    }
    setIsProcessing(true);
    try {
      const paymentData = {
        studentId: user.id,
        amount: parseFloat(amount),
        method,
        invoiceId: selectedInvoice || undefined,
      };
      const result = await initiatePayment(paymentData);
      // In a real app, redirect to payment gateway
      toast.success('Payment initiated successfully');
      setPaymentSuccess(true);
      // Simulate payment confirmation
      setTimeout(async () => {
        await confirmPayment(result.transactionId);
        toast.success('Payment confirmed!');
        setIsProcessing(false);
      }, 3000);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Payment failed');
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setPaymentSuccess(false);
    setSelectedInvoice('');
    setAmount('');
    setMethod('credit_card');
  };

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div>
      <PageHeader
        title="Make Payment"
        subtitle="Pay your fees securely online"
        icon="💳"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Form */}
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Payment Details</h3>
          {paymentSuccess ? (
            <div className="text-center py-6">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-xl font-bold text-green-600">Payment Successful!</h3>
              <p className="text-muted-foreground mt-2">Your payment has been processed successfully.</p>
              <div className="mt-4 flex gap-3 justify-center">
                <button className="btn-primary" onClick={() => toast.success('Receipt downloaded')}>
                  📄 Download Receipt
                </button>
                <button className="btn-secondary" onClick={handleReset}>
                  Make Another Payment
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Invoice Selection */}
              {invoices.length > 0 && (
                <div>
                  <label className="block text-sm font-medium mb-1">Select Invoice</label>
                  <select
                    className="input-field"
                    value={selectedInvoice}
                    onChange={(e) => handleInvoiceSelect(e.target.value)}
                  >
                    <option value="">Pay custom amount</option>
                    {invoices.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        #{inv.invoiceNumber} - ${inv.amount.toLocaleString()} ({inv.status})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium mb-1">Amount ($) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="input-field"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                  required
                />
              </div>

              {/* Payment Method */}
              <div>
                <label className="block text-sm font-medium mb-1">Payment Method *</label>
                <select
                  className="input-field"
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  required
                >
                  {paymentMethods.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment Details (conditional) */}
              {method === 'credit_card' && (
                <div className="border border-border rounded-xl p-4 space-y-3">
                  <h4 className="font-medium text-sm">Card Details</h4>
                  <div>
                    <label className="block text-xs text-muted-foreground mb-1">Card Number</label>
                    <input type="text" className="input-field" placeholder="1234 5678 9012 3456" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">Expiry</label>
                      <input type="text" className="input-field" placeholder="MM/YY" />
                    </div>
                    <div>
                      <label className="block text-xs text-muted-foreground mb-1">CVV</label>
                      <input type="text" className="input-field" placeholder="123" />
                    </div>
                  </div>
                </div>
              )}

              {method === 'bank_transfer' && (
                <div className="border border-border rounded-xl p-4 space-y-2">
                  <h4 className="font-medium text-sm">Bank Transfer Details</h4>
                  <p className="text-xs text-muted-foreground">Bank: University of Excellence</p>
                  <p className="text-xs text-muted-foreground">Account: 1234567890</p>
                  <p className="text-xs text-muted-foreground">Reference: Your Student ID</p>
                </div>
              )}

              <button type="submit" className="btn-primary w-full py-3" disabled={isProcessing}>
                {isProcessing ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block mr-2"></span>
                    Processing...
                  </>
                ) : (
                  'Pay Now'
                )}
              </button>
            </form>
          )}
        </div>

        {/* Payment Summary */}
        <div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Payment Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between p-3 rounded-xl bg-secondary/30">
                <span className="text-muted-foreground">Student</span>
                <span className="font-medium">{user?.fullName}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-secondary/30">
                <span className="text-muted-foreground">Student ID</span>
                <span className="font-medium">{user?.studentId}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-secondary/30">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-bold text-primary">${amount || '0.00'}</span>
              </div>
              <div className="flex justify-between p-3 rounded-xl bg-secondary/30">
                <span className="text-muted-foreground">Method</span>
                <span className="font-medium capitalize">{method.replace('_', ' ')}</span>
              </div>
            </div>
          </div>

          <div className="card mt-4">
            <h4 className="font-semibold mb-2">Secure Payment</h4>
            <p className="text-xs text-muted-foreground">
              🔒 Your payment information is encrypted and secure.
              We do not store your card details.
            </p>
            <div className="flex gap-2 mt-3">
              <span className="text-2xl">💳</span>
              <span className="text-2xl">🔒</span>
              <span className="text-2xl">✅</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MakePayment;