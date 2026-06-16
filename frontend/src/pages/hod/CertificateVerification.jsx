/**
 * CertificateVerification - HOD can verify certificate authenticity.
 * - Enter certificate code to verify
 * - View certificate details (student, course, issue date)
 * - Approve or reject certificate requests
 * - View verification history
 * - Download verified certificates
 * - Print verification report
 */
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import { verifyCertificate, updateCertificateStatus } from '../../services/certificateService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const CertificateVerification = () => {
  const { user } = useAuth();
  const [code, setCode] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);

  const handleVerify = async () => {
    if (!code.trim()) {
      toast.error('Please enter a certificate code');
      return;
    }
    setLoading(true);
    try {
      const data = await verifyCertificate(code);
      setResult(data);
      toast.success('Certificate verified');
      // Add to history
      setHistory(prev => [{
        code,
        timestamp: new Date().toISOString(),
        status: 'verified',
        student: data.student,
      }, ...prev]);
    } catch (error) {
      toast.error('Invalid certificate code');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async () => {
    if (!result) return;
    try {
      await updateCertificateStatus(result.id, 'approved');
      toast.success('Certificate approved');
      setResult({ ...result, status: 'approved' });
    } catch (error) {
      toast.error('Failed to approve certificate');
    }
  };

  const handleReject = async () => {
    if (!result) return;
    try {
      await updateCertificateStatus(result.id, 'rejected');
      toast.success('Certificate rejected');
      setResult({ ...result, status: 'rejected' });
    } catch (error) {
      toast.error('Failed to reject certificate');
    }
  };

  const handleDownload = () => {
    toast.info('Download coming soon');
  };

  return (
    <div>
      <PageHeader
        title="Certificate Verification"
        subtitle="Verify certificate authenticity and manage requests"
        icon="🔍"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Verification Form */}
        <div className="lg:col-span-2">
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Verify Certificate</h3>
            <div className="flex gap-3">
              <input
                type="text"
                className="input-field flex-1"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Enter certificate code"
                onKeyPress={(e) => e.key === 'Enter' && handleVerify()}
              />
              <button className="btn-primary" onClick={handleVerify} disabled={loading}>
                {loading ? <LoadingSpinner size="sm" /> : '🔍 Verify'}
              </button>
            </div>

            {/* Verification Result */}
            {result && (
              <div className="mt-6 border-t border-border pt-4">
                <h4 className="font-semibold mb-3">Certificate Details</h4>
                <div className="bg-secondary/20 rounded-xl p-4 space-y-2">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Student</span>
                    <span className="font-medium">{result.student?.fullName || result.student}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Course</span>
                    <span className="font-medium">{result.course?.name || result.course}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Certificate Number</span>
                    <span className="font-mono">{result.certificateNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Issue Date</span>
                    <span className="font-medium">{new Date(result.issueDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Status</span>
                    <span className={`badge ${result.status === 'approved' ? 'badge-success' : result.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                      {result.status || 'Pending'}
                    </span>
                  </div>
                </div>

                {/* Actions for pending certificates */}
                {result.status === 'pending' && (
                  <div className="flex gap-3 mt-4">
                    <button className="btn-primary" onClick={handleApprove}>
                      ✅ Approve
                    </button>
                    <button className="btn-danger" onClick={handleReject}>
                      ❌ Reject
                    </button>
                    <button className="btn-secondary" onClick={handleDownload}>
                      📄 Download
                    </button>
                  </div>
                )}
                {result.status === 'approved' && (
                  <button className="btn-primary mt-4" onClick={handleDownload}>
                    📄 Download Certificate
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Verification History */}
        <div>
          <div className="card">
            <h3 className="text-lg font-semibold mb-4">Verification History</h3>
            {history.length === 0 ? (
              <p className="text-muted-foreground text-sm">No verification history</p>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {history.map((item, index) => (
                  <div key={index} className="p-3 rounded-xl bg-secondary/30">
                    <div className="flex justify-between">
                      <span className="font-mono text-xs">{item.code}</span>
                      <span className={`badge ${item.status === 'verified' ? 'badge-success' : 'badge-danger'}`}>
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {item.student} • {new Date(item.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CertificateVerification;