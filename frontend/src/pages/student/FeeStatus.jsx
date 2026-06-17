/**
 * FeeStatus - Student can view fee status and payment history.
 * - Show total due, paid, balance
 * - View payment history
 * - Show invoice details
 * - Payment breakdown by semester/year
 * - Upcoming payment deadlines
 * - Download invoice
 * - Make payment link
//  */
import React, { useState, useEffect } from 'react';  
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { getStudentFees, getStudentPayments, getStudentInvoices } from '../../services/feeService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';

const FeeStatus = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [feeSummary, setFeeSummary] = useState({ totalDue: 0, paid: 0, balance: 0 });
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [upcomingDeadlines, setUpcomingDeadlines] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [feeData, paymentData, invoiceData] = await Promise.all([
          getStudentFees(user.id),
          getStudentPayments(user.id),
          getStudentInvoices(user.id),
        ]);
        setFeeSummary({
          totalDue: feeData.totalDue || 0,
          paid: feeData.paid || 0,
          balance: feeData.balance || 0,
        });
        setPayments(paymentData);
        setInvoices(invoiceData);
        setUpcomingDeadlines(feeData.upcomingDeadlines || []);
      } catch (error) {
        toast.error('Failed to load fee data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Fee Status"
        subtitle="View your fee details and payment history"
        icon="💰"
        actions={
          <Link to="/student/payment" className="btn-primary">
            💳 Make Payment
          </Link>
        }
      />

      {/* Fee Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="stat-card bg-gradient-to-br from-blue-500 to-blue-600">
          <div>
            <p className="text-sm font-medium text-white/80">Total Due</p>
            <p className="text-2xl font-bold text-white">${feeSummary.totalDue.toLocaleString()}</p>
          </div>
        </div>
        <div className="stat-card bg-gradient-to-br from-green-500 to-green-600">
          <div>
            <p className="text-sm font-medium text-white/80">Paid</p>
            <p className="text-2xl font-bold text-white">${feeSummary.paid.toLocaleString()}</p>
          </div>
        </div>
        <div className={`stat-card bg-gradient-to-br ${feeSummary.balance > 0 ? 'from-red-500 to-red-600' : 'from-green-500 to-green-600'}`}>
          <div>
            <p className="text-sm font-medium text-white/80">Balance</p>
            <p className="text-2xl font-bold text-white">${feeSummary.balance.toLocaleString()}</p>
          </div>
        </div>
      </div>

      {/* Upcoming Deadlines */}
      {upcomingDeadlines.length > 0 && (
        <div className="card">
          <h3 className="text-lg font-semibold mb-4">Upcoming Deadlines</h3>
          <div className="space-y-3">
            {upcomingDeadlines.map((deadline, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                <div>
                  <p className="font-medium">{deadline.description}</p>
                  <p className="text-xs text-muted-foreground">Invoice #{deadline.invoiceNumber}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">${deadline.amount.toLocaleString()}</p>
                  <span className={`badge ${deadline.daysUntil <= 3 ? 'badge-danger' : deadline.daysUntil <= 7 ? 'badge-warning' : 'badge-info'}`}>
                    {deadline.daysUntil} days left
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Payments */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Recent Payments</h3>
        {payments.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">No payment history</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="px-4 py-3 text-left font-semibold">Date</th>
                  <th className="px-4 py-3 text-left font-semibold">Amount</th>
                  <th className="px-4 py-3 text-left font-semibold">Method</th>
                  <th className="px-4 py-3 text-left font-semibold">Reference</th>
                  <th className="px-4 py-3 text-left font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {payments.slice(0, 10).map((payment, index) => (
                  <tr key={index} className="border-b border-border/50 hover:bg-secondary/30">
                    <td className="px-4 py-3">{new Date(payment.date).toLocaleDateString()}</td>
                    <td className="px-4 py-3 font-bold">${payment.amount.toLocaleString()}</td>
                    <td className="px-4 py-3">
                      <span className="badge badge-info">{payment.method}</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">{payment.reference || '-'}</td>
                    <td className="px-4 py-3">
                      <span className={`badge ${payment.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                        {payment.status || 'Completed'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Invoices */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Invoices</h3>
        {invoices.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">No invoices</p>
        ) : (
          <div className="space-y-3">
            {invoices.slice(0, 5).map((invoice, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                <div>
                  <p className="font-medium">Invoice #{invoice.invoiceNumber}</p>
                  <p className="text-xs text-muted-foreground">Due: {new Date(invoice.dueDate).toLocaleDateString()}</p>
                </div>
                <div className="text-right">
                  <p className="font-bold">${invoice.amount.toLocaleString()}</p>
                  <span className={`badge ${invoice.status === 'paid' ? 'badge-success' : invoice.status === 'overdue' ? 'badge-danger' : 'badge-warning'}`}>
                    {invoice.status || 'Pending'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default FeeStatus;