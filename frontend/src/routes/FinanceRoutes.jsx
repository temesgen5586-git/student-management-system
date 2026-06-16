/**
 * Finance-specific routes
 * - All routes under /finance/*
 * - Protected by RoleBasedRoute with 'finance' role
 */
import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import RoleBasedRoute from '../components/common/RoleBasedRoute';
import Layout from '../components/common/Layout';
import LoadingSpinner from '../components/common/LoadingSpinner';

const FinanceDashboard = lazy(() => import('../pages/finance/FinanceDashboard'));
const FeeCollection = lazy(() => import('../pages/finance/FeeCollection'));
const InvoiceList = lazy(() => import('../pages/finance/InvoiceList'));
const PaymentHistory = lazy(() => import('../pages/finance/PaymentHistory'));
const CostSharingReport = lazy(() => import('../pages/finance/CostSharingReport'));
const DownloadInvoice = lazy(() => import('../pages/finance/DownloadInvoice'));
const DownloadReceipt = lazy(() => import('../pages/finance/DownloadReceipt'));

const FinanceRoutes = () => {
  return (
    <RoleBasedRoute allowedRoles={['finance']}>
      <Layout>
        <Suspense fallback={<LoadingSpinner size="lg" className="min-h-[400px]" />}>
          <Routes>
            <Route path="dashboard" element={<FinanceDashboard />} />
            <Route path="fees" element={<FeeCollection />} />
            <Route path="invoices" element={<InvoiceList />} />
            <Route path="payments" element={<PaymentHistory />} />
            <Route path="cost-sharing" element={<CostSharingReport />} />
            <Route path="download-invoice" element={<DownloadInvoice />} />
            <Route path="download-receipt" element={<DownloadReceipt />} />
            
            <Route path="*" element={<Navigate to="/finance/dashboard" replace />} />
          </Routes>
        </Suspense>
      </Layout>
    </RoleBasedRoute>
  );
};

export default FinanceRoutes;