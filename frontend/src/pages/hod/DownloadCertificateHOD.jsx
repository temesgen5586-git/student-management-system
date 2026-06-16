/**
 * DownloadCertificateHOD - HOD can download approved certificates.
 * - Search certificates by student name or certificate number
 * - Filter by department, status, date range
 * - Download individual certificate as PDF
 * - Bulk download selected certificates
 * - View certificate preview
 * - Print certificates
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getCertificates, downloadCertificate } from '../../services/certificateService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const DownloadCertificateHOD = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isDownloading, setIsDownloading] = useState(false);
  const [filters, setFilters] = useState({ status: 'approved', department: '' });

  const columns = [
    {
      key: 'student',
      label: 'Student',
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{value?.fullName || value || '-'}</p>
          <p className="text-xs text-muted-foreground">{value?.studentId}</p>
        </div>
      ),
    },
    {
      key: 'course',
      label: 'Course',
      render: (value) => value?.name || value || '-',
    },
    {
      key: 'certificateNumber',
      label: 'Certificate #',
      render: (value) => <span className="font-mono text-xs">{value || '-'}</span>,
    },
    {
      key: 'issueDate',
      label: 'Issue Date',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'approved' ? 'badge-success' : value === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
          {value || 'Pending'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        const data = await getCertificates({
          department: user.departmentId,
          ...filters,
        });
        setCertificates(data);
      } catch (error) {
        toast.error('Failed to load certificates');
      } finally {
        setLoading(false);
      }
    };
    fetchCertificates();
  }, [user.departmentId, filters]);

  const handleSelectAll = (checked) => {
    if (checked) {
      setSelectedIds(certificates.map(c => c.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectRow = (id, checked) => {
    if (checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(i => i !== id));
    }
  };

  const handleBulkDownload = async () => {
    if (selectedIds.length === 0) {
      toast.error('Please select at least one certificate');
      return;
    }
    setIsDownloading(true);
    try {
      for (const id of selectedIds) {
        const cert = certificates.find(c => c.id === id);
        if (cert) {
          const blob = await downloadCertificate(id);
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `certificate_${cert.student?.fullName || 'student'}.pdf`;
          a.click();
          window.URL.revokeObjectURL(url);
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      toast.success(`Downloaded ${selectedIds.length} certificates`);
      setSelectedIds([]);
    } catch (error) {
      toast.error('Download failed for some certificates');
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSingleDownload = async (certificate) => {
    try {
      const blob = await downloadCertificate(certificate.id);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `certificate_${certificate.student?.fullName || 'student'}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
      toast.success('Download started');
    } catch (error) {
      toast.error('Download failed');
    }
  };

  const rowActions = (row) => (
    <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
      <button
        onClick={() => handleSingleDownload(row)}
        className="p-1 rounded-lg hover:bg-secondary transition-colors"
        title="Download certificate"
      >
        📄
      </button>
    </div>
  );

  const enhancedColumns = [
    {
      key: 'selection',
      label: '',
      render: (_, row) => (
        <input
          type="checkbox"
          checked={selectedIds.includes(row.id)}
          onChange={(e) => handleSelectRow(row.id, e.target.checked)}
          className="rounded border-border accent-primary"
          onClick={(e) => e.stopPropagation()}
        />
      ),
    },
    ...columns,
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => rowActions(row),
    },
  ];

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div>
      <PageHeader
        title="Download Certificates"
        subtitle="Download approved certificates from your department"
        icon="📄"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="approved">Approved</option>
              <option value="issued">Issued</option>
              <option value="pending">Pending</option>
              <option value="all">All</option>
            </select>
            {selectedIds.length > 0 && (
              <button
                className="btn-primary"
                onClick={handleBulkDownload}
                disabled={isDownloading}
              >
                {isDownloading ? 'Downloading...' : `📥 Download (${selectedIds.length})`}
              </button>
            )}
          </>
        }
      />

      <DataTable
        columns={enhancedColumns}
        data={certificates}
        isLoading={loading}
        searchPlaceholder="Search by student name or certificate number..."
        emptyMessage="No certificates found"
        pagination
        pageSize={10}
      />
    </div>
  );
};

export default DownloadCertificateHOD;