/**
 * DownloadCertificateDean - Dean can download approved certificates.
 * - Search certificates by student name, ID, or certificate number
 * - View certificate status
 * - Download individual certificate as PDF
 * - Bulk download selected certificates
 * - Filter by department or date range
 * - Preview certificate before download
 */
import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getCertificates, downloadCertificate } from '../../services/certificateService';
import { getDepartments } from '../../services/departmentService';
import CertificateDownloadButton from '../../components/certificates/CertificateDownloadButton';
import toast from 'react-hot-toast';

const DownloadCertificateDean = () => {
  const [certificates, setCertificates] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('approved');
  const [isDownloading, setIsDownloading] = useState(false);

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
      sortable: true,
      render: (value) => value?.name || value || '-',
    },
    {
      key: 'certificateNumber',
      label: 'Certificate #',
      render: (value) => <span className="font-mono text-xs">{value || '-'}</span>,
    },
    {
      key: 'department',
      label: 'Department',
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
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
    const fetchData = async () => {
      try {
        const [certsData, deptsData] = await Promise.all([
          getCertificates({
            status: statusFilter || undefined,
            department: departmentFilter || undefined,
          }),
          getDepartments(),
        ]);
        setCertificates(certsData);
        setDepartments(deptsData);
      } catch (error) {
        toast.error('Failed to load certificates');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [departmentFilter, statusFilter]);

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
      // Download each certificate sequentially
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
          // Small delay between downloads
          await new Promise(resolve => setTimeout(resolve, 500));
        }
      }
      toast.success(`Downloaded ${selectedIds.length} certificates`);
      setSelectedIds([]);
    } catch (error) {
      toast.error('Failed to download some certificates');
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
        className="p-1 rounded-lg hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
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

  return (
    <div>
      <PageHeader
        title="Download Certificates"
        subtitle="Download issued certificates"
        icon="📄"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="approved">Approved</option>
              <option value="issued">Issued</option>
              <option value="pending">Pending</option>
              <option value="all">All</option>
            </select>
            <select
              className="input-field w-auto py-2"
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <option value="">All Departments</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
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
        searchPlaceholder="Search by student name, ID, or certificate number..."
        emptyMessage="No certificates found"
        pagination
        pageSize={10}
      />
    </div>
  );
};

export default DownloadCertificateDean;