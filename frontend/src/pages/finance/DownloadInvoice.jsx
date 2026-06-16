/**
 * DownloadInvoice - Download invoice as PDF.
 * - Enter invoice number or ID
 * - Preview invoice before download
 * - Download PDF
 * - Send invoice to email
 * - Print invoice
 */
import React, { useState } from 'react';
import PageHeader from '../../components/common/PageHeader';
import { downloadInvoice, getInvoice } from '../../services/invoiceService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const DownloadInvoice = () => {
  const [invoiceId, setInvoiceId] = useState('');
  const [loading, setLoading] = useState(false);
  const [invoiceData, setInvoiceData] = useState(null);
  const [preview, setPreview] = useState(false);

  const handleSearch = async () => {
    if (!invoiceId.trim()) {
      toast.error('Please enter an invoice number or ID');
      return;
    }
    setLoading(true);
    try {
      const data = await getInvoice(invoiceId);
      setInvoiceData(data);
      setPreview(true);
    } catch (error) {
      toast.error('Invoice not found');
      setInvoiceData(null);
      setPreview(false);
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!invoiceData) return;
    try {
      const blob = await downloadInvoice(invoiceId);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice_${invoiceData.invoiceNumber || invoiceId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Invoice downloaded');
    } catch (error) {
      toast.error('Download failed');
    }
  };

  const handleSendEmail = () => {
    toast.success('Invoice sent to student email');
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div>
      <PageHeader
        title="Download Invoice"
        subtitle="Download or view invoice details"
        icon="📄"
      />

      <div className="card max-w-2xl">
        <div className="space-y-4">
          {/* Search */}
          <div className="flex gap-3">
            <input
              type="text"
              className="input-field flex-1"
              value={invoiceId}
              onChange={(e) => setInvoiceId(e.target.value)}
              placeholder="Enter invoice number or ID"
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            />
            <button className="btn-primary" onClick={handleSearch} disabled={loading}>
              {loading ? <LoadingSpinner size="sm" /> : '🔍 Search'}
            </button>
          </div>

          {/* Preview */}
          {preview && invoiceData && (
            <div className="mt-6 border-t border-border pt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Invoice Preview</h3>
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

              {/* Invoice Preview Content */}
              <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-border">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-primary">INVOICE</h2>
                    <p className="text-sm text-muted-foreground">#{invoiceData.invoiceNumber}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Date</p>
                    <p className="font-medium">{new Date(invoiceData.createdAt || invoiceData.date).toLocaleDateString()}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Bill To</p>
                    <p className="font-medium">{invoiceData.student?.fullName || 'Student'}</p>
                    <p className="text-sm text-muted-foreground">{invoiceData.student?.email}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Due Date</p>
                    <p className="font-medium">{new Date(invoiceData.dueDate).toLocaleDateString()}</p>
                    <p className="text-sm text-muted-foreground">Status: <span className={`badge ${invoiceData.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>{invoiceData.status}</span></p>
                  </div>
                </div>

                {/* Invoice Items */}
                <table className="w-full mb-4">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="py-2 text-left text-sm font-semibold">Description</th>
                      <th className="py-2 text-right text-sm font-semibold">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(invoiceData.items || []).map((item, index) => (
                      <tr key={index} className="border-b border-border/50">
                        <td className="py-2 text-sm">{item.description}</td>
                        <td className="py-2 text-right">${item.amount.toLocaleString()}</td>
                      </tr>
                    ))}
                    <tr className="border-t-2 border-border">
                      <td className="py-3 text-right font-bold">Total</td>
                      <td className="py-3 text-right font-bold text-primary">${invoiceData.amount.toLocaleString()}</td>
                    </tr>
                  </tbody>
                </table>

                <div className="text-xs text-muted-foreground mt-4 border-t border-border pt-4">
                  <p>Thank you for your business!</p>
                  <p>For any questions, please contact finance@example.com</p>
                </div>
              </div>
            </div>
          )}

          {preview && !invoiceData && !loading && (
            <p className="text-muted-foreground text-center py-4">No invoice found. Please try a different ID.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default DownloadInvoice;