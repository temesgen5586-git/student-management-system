/**
 * FinanceDashboard - Financial overview dashboard for finance officers.
 * Displays key financial metrics and statistics.
 * - Shows total revenue, pending invoices, overdue payments, monthly income
 * - Charts for revenue trends and payment distribution
 * - Quick access to common finance actions
 * - Recent transactions feed
 * - Payment status summary
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getFinanceDashboard } from '../../services/dashboardService';
import PageHeader from '../../components/common/PageHeader';
import DashboardCards from '../../components/charts/DashboardCards';
import BarChart from '../../components/charts/BarChart';
import PieChart from '../../components/charts/PieChart';
import LineChart from '../../components/charts/LineChart';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

const FinanceDashboard = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);
  const [revenueTrend, setRevenueTrend] = useState([]);
  const [paymentDistribution, setPaymentDistribution] = useState([]);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getFinanceDashboard();
        setOverview(data);
        setStats([
          { label: 'Total Revenue', value: `$${data.totalRevenue?.toLocaleString() || '0'}`, icon: '💰', color: 'from-blue-500 to-blue-600' },
          { label: 'Pending Invoices', value: data.pendingInvoices || '0', icon: '🧾', color: 'from-yellow-500 to-yellow-600' },
          { label: 'Overdue Payments', value: data.overduePayments || '0', icon: '⚠️', color: 'from-red-500 to-red-600' },
          { label: 'This Month', value: `$${data.monthlyRevenue?.toLocaleString() || '0'}`, icon: '📈', color: 'from-green-500 to-green-600' },
        ]);
        setRevenueTrend(data.revenueTrend || []);
        setPaymentDistribution(data.paymentDistribution || []);
        setRecentTransactions(data.recentTransactions || []);
      } catch (error) {
        console.error('Failed to fetch dashboard data:', error);
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Finance Dashboard"
        subtitle={`Welcome, ${user?.fullName || 'Finance Officer'}! Here's your financial overview.`}
        icon="💰"
        actions={
          <Link to="/finance/invoices" className="btn-primary">
            + Create Invoice
          </Link>
        }
      />

      <DashboardCards stats={stats} />

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LineChart
          data={revenueTrend}
          xKey="month"
          yKeys={['revenue', 'expenses']}
          colors={['#3B82F6', '#EF4444']}
          title="Revenue & Expenses Trend"
        />
        <PieChart
          data={paymentDistribution}
          title="Payment Distribution by Method"
        />
      </div>

      {/* Quick Stats and Recent Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Stats */}
        <div className="lg:col-span-1 space-y-4">
          <div className="card">
            <h3 className="text-lg font-semibold mb-3">Financial Summary</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 rounded-xl bg-secondary/30">
                <span className="text-sm text-muted-foreground">Total Invoices</span>
                <span className="font-bold">{overview?.totalInvoices || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-secondary/30">
                <span className="text-sm text-muted-foreground">Total Payments</span>
                <span className="font-bold">{overview?.totalPayments || 0}</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-secondary/30">
                <span className="text-sm text-muted-foreground">Collection Rate</span>
                <span className="font-bold text-green-600">{overview?.collectionRate || 0}%</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-xl bg-destructive/10">
                <span className="text-sm text-muted-foreground">Outstanding Balance</span>
                <span className="font-bold text-destructive">${overview?.outstandingBalance?.toLocaleString() || '0'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Recent Transactions</h3>
              <Link to="/finance/payments" className="text-sm text-primary hover:underline">
                View All
              </Link>
            </div>
            {recentTransactions.length === 0 ? (
              <p className="text-muted-foreground text-sm">No recent transactions</p>
            ) : (
              <div className="space-y-3">
                {recentTransactions.slice(0, 5).map((transaction, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">
                        {transaction.type === 'payment' ? '💳' : transaction.type === 'invoice' ? '🧾' : '💰'}
                      </span>
                      <div>
                        <p className="font-medium text-sm">{transaction.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {transaction.student || transaction.customer} • {new Date(transaction.date).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${transaction.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toLocaleString()}
                      </p>
                      <span className={`badge ${transaction.status === 'completed' ? 'badge-success' : transaction.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                        {transaction.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          <Link to="/finance/invoices" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">🧾</span>
            <span className="text-sm">Create Invoice</span>
          </Link>
          <Link to="/finance/payments" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">💳</span>
            <span className="text-sm">Record Payment</span>
          </Link>
          <Link to="/finance/fees" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">💰</span>
            <span className="text-sm">Manage Fees</span>
          </Link>
          <Link to="/finance/cost-sharing" className="p-4 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors text-center">
            <span className="text-2xl block">📊</span>
            <span className="text-sm">Cost Sharing</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FinanceDashboard;