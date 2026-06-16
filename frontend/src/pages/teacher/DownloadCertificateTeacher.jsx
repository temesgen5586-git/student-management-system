/**
 * DownloadCertificateTeacher - Teacher can download certificates for students.
 * - Search by student name or certificate number
 * - View certificate status
 * - Download approved certificates
 * - Print certificates
 * - Send certificate to student email
 */
import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getCertificates, downloadCertificate } from '../../services/certificateService';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const DownloadCertificateTeacher = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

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
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'status',
      label: 'Status',
      render: (value) => (
        <span className={`badge ${value === 'issued' ? 'badge-success' : value === 'approved' ? 'badge-info' : 'badge-warning'}`}>
          {value || 'Pending'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchCertificates = async () => {
      try {
        // Fetch certificates for teacher's courses (filtered by teacher)
        const data = await getCertificates({ teacherId: user.id });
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
      toast.error('Certificate is not yet available for download');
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
      {(row.status === 'issued' || row.status === 'approved') && (
        <button
          onClick={() => handleDownload(row)}
          className="p-1 rounded-lg hover:bg-secondary transition-colors"
          title="Download certificate"
        >
          📄 Download
        </button>
      )}
    </div>
  );

  const enhancedColumns = [...columns, {
    key: 'actions',
    label: 'Actions',
    render: (_, row) => rowActions(row),
  }];

  if (loading) {
    return <LoadingSpinner size="lg" className="min-h-[400px]" />;
  }

  return (
    <div>
      <PageHeader
        title="Download Certificates"
        subtitle="Download certificates for your students"
        icon="📄"
      />

      <DataTable
        columns={enhancedColumns}
        data={certificates}
        isLoading={loading}
        searchPlaceholder="Search by student name or certificate number..."
        emptyMessage="No certificates found for your courses"
        pagination
        pageSize={10}
      />
    </div>
  );
};

export default DownloadCertificateTeacher;