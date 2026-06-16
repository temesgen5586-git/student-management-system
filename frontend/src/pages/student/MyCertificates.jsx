/**
 * MyCertificates - Student can view all their certificates.
 * - List all certificates with details
 * - Show status (pending, approved, issued, rejected)
 * - Download issued certificates
 * - Request new certificate link
 * - View certificate details
 * - Track processing progress
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getCertificates, downloadCertificate } from '../../services/certificateService';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const MyCertificates = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    {
      key: 'course',
      label: 'Course',
      sortable: true,
      render: (value) => value?.name || value || '-',
    },
    {
      key: 'certificateNumber',
      label: 'Certificate #',
      render: (value) => <span className="font-mono text-xs">{value || '-'}</span>,
    },
    {
      key: 'requestDate',
      label: 'Request Date',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'issueDate',
      label: 'Issue Date',
      sortable: true,
      render: (value) => value ? new Date(value).toLocaleDateString() : '-',
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'issued' ? 'badge-success' : value === 'approved' ? 'badge-info' : value === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
          {value || 'Pending'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const data = await getCertificates({ studentId: user.id });
        setCertificates(data);
      } catch (error) {
        toast.error('Failed to load certificates');
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, [user]);

  const handleDownload = async (certificate) => {
    if (certificate.status !== 'issued' && certificate.status !== 'approved') {
      toast.error('Certificate is not yet ready for download');
      return;
    }
    try {
      const blob = await downloadCertificate(certificate.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate_${certificate.certificateNumber || certificate.id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Download started');
    } catch (error) {
      toast.error('Download failed');
    }
  };

  const rowActions = (row) => (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      {row.status === 'issued' || row.status === 'approved' ? (
        <button
          onClick={() => handleDownload(row)}
          className="p-1 rounded-lg hover:bg-secondary transition-colors"
          title="Download certificate"
        >
          📄 Download
        </button>
      ) : row.status === 'pending' ? (
        <span className="text-xs text-muted-foreground">Processing...</span>
      ) : (
        <span className="text-xs text-muted-foreground">{row.status}</span>
      )}
    </div>
  );

  const enhancedColumns = [...columns, {
    key: 'actions',
    label: 'Actions',
    render: (_, row) => rowActions(row),
  }];

  return (
    <div>
      <PageHeader
        title="My Certificates"
        subtitle="View and download your certificates"
        icon="📜"
        actions={
          <Link to="/student/request-certificate" className="btn-primary">
            + Request Certificate
          </Link>
        }
      />

      <DataTable
        columns={enhancedColumns}
        data={certificates}
        isLoading={loading}
        searchPlaceholder="Search by course or certificate number..."
        emptyMessage={
          <div className="text-center py-8">
            <span className="text-4xl block mb-3">📜</span>
            <p className="text-muted-foreground">You don't have any certificates yet.</p>
            <Link to="/student/request-certificate" className="text-primary hover:underline mt-2 inline-block">
              Request your first certificate
            </Link>
          </div>
        }
        pagination
        pageSize={10}
      />
    </div>
  );
};

export default MyCertificates;