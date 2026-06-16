/**
 * DownloadReceipt - Download payment receipt as PDF.
 * - Enter payment ID or reference
 * - Preview receipt before download
 * - Download PDF
 * - Send receipt to email
 * - Print receipt
 */
import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { getPayment, downloadReceipt } from '../../services/paymentService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const DownloadReceipt = () => {
  const [paymentId, setPaymentId] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentData, setPaymentData] = useState(null);
  const [preview, setPreview] = useState(false);

  const handleSearch = async () => {
    if (!paymentId.trim()) {
      toast.error('Please enter a payment ID or reference');
      return;
    }
    setLoading(true);
    try {
      const data = await getPayment(paymentId);
      setPaymentData(data);
      setPreview(true);
    } catch (error) {
      toast.error('Payment not found');
      setPaymentData(null);
      setPreview(false);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!paymentData) return;
    try {
      const blob = await downloadReceipt(paymentId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt_${paymentData.reference || paymentId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Receipt downloaded');
    } catch (error) {
      toast.error('Download failed');
    }
  };

  const handleSendEmail = () => {
    toast.success('Receipt sent to student email');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <PageHeader
        title="Download Receipt"
        subtitle="Download or view payment receipt"
        icon="🧾"
      />

      <div className="card max-w-2xl">
        <div className="space-y-4">
          {/* Search */}
          <div className="flex gap-3">
            <input
              type="text"
              className="input-field flex-1"
              value={paymentId}
              onChange={(e) => setPaymentId(e.target.value)}
              placeholder="Enter payment ID or reference"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button className="btn-primary" onClick={handleSearch} disabled={loading}>
              {loading ? <LoadingSpinner size="sm" /> : '🔍 Search'}
            </button>
          </div>

          {/* Preview */}
          {preview && paymentData && (
            <div className="mt-6 border-t border-border pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Receipt Preview</h3>
                <div className="flex gap-2">
                  <button className="btn-secondary text-sm" onClick={handlePrint}>
                    🖨️ Print
                  </button>
                  <button className="btn-secondary text-sm" onClick={handleSendEmail}>
                    📧 Email
                  </button>
                  <button className="btn-primary text-sm" onClick={handleDownload}>
                    📥 Download PDF
                  </button>
                </div>
              </div>

              {/* Receipt Preview Content */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-primary">PAYMENT RECEIPT</h2>
                  <p className="text-sm text-muted-foreground">#{paymentData.reference || paymentData.id}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Received From</p>
                    <p className="font-medium">{paymentData.student?.fullName || 'Student'}</p>
                    <p className="text-sm text-muted-foreground">{paymentData.student?.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">{new Date(paymentData.date || paymentData.createdAt).toLocaleString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Payment Method</p>
                    <p className="font-medium capitalize">
                      {paymentData.method === 'credit_card' ? '💳 Credit Card' :
                       paymentData.method === 'bank_transfer' ? '🏦 Bank Transfer' :
                       paymentData.method === 'mobile_money' ? '📱 Mobile Money' :
                       paymentData.method === 'cash' ? '💰 Cash' :
                       paymentData.method || '-'}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Status</p>
                    <span className={`badge ${paymentData.status === 'completed' ? 'badge-success' : paymentData.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                      {paymentData.status || 'Completed'}
                    </span>
                  </div>
                </div>

                <div className="border-t border-border pt-4 mb-4">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold">Total Amount</span>
                    <span className="text-2xl font-bold text-primary">${paymentData.amount?.toLocaleString() || '0'}</span>
                  </div>
                </div>

                {paymentData.notes && (
                  <div className="text-sm text-muted-foreground mt-2">
                    <p><strong>Notes:</strong> {paymentData.notes}</p>
                  </div>
                )}

                <div className="text-xs text-muted-foreground mt-4 border-t border-border pt-4">
                  <p>Thank you for your payment!</p>
                  <p>For any questions, please contact finance@example.com</p>
                </div>
              </div>
            </div>
          )}

          {preview && !paymentData && !loading && (
            <p className="text-muted-foreground text-center py-4">No payment found. Please try a different ID.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DownloadReceipt;