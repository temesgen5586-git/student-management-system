/**
 * CertificateApprovalBatch - Dean can approve/reject certificate requests in bulk.
 * - Lists pending certificate requests
 * - Shows student, course, request date, status
 * - Batch approve selected certificates
 * - Approve or reject individual certificates
 * - Filter by department
 * - Download approved certificates
 * - View certificate details before approval
 */
import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import ConfirmModal from '../../components/modals/ConfirmModal';
import { getCertificates, updateCertificateStatus, downloadCertificate } from '../../services/certificateService';
import { getDepartments } from '../../services/departmentService';
import toast from 'react-hot-toast';

const CertificateApprovalBatch = () => {
  const [certificates, setCertificates] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [actionModal, setActionModal] = useState(null);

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
      key: 'department',
      label: 'Department',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'requestDate',
      label: 'Request Date',
      sortable: true,
      render: (value) => new Date(value).toLocaleDateString(),
    },
    {
      key: 'certificateType',
      label: 'Type',
      render: (value) => <span className="badge badge-neutral">{value || 'Standard'}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'pending' ? 'badge-warning' : value === 'approved' ? 'badge-success' : 'badge-danger'}`}>
          {value || 'Pending'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [certsData, deptsData] = await Promise.all([
          getCertificates({ status: 'pending', department: departmentFilter || undefined }),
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
  }, [departmentFilter]);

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

  const handleBatchApprove = async () => {
    if (selectedIds.length === 0) {
      toast.error('Please select at least one certificate');
      return;
    }
    setIsProcessing(true);
    try {
      await Promise.all(
        selectedIds.map(id => updateCertificateStatus(id, 'approved'))
      );
      toast.success(`${selectedIds.length} certificates approved`);
      setSelectedIds([]);
      // Refresh list
      const data = await getCertificates({ status: 'pending', department: departmentFilter || undefined });
      setCertificates(data);
    } catch (error) {
      toast.error('Failed to approve certificates');
    } finally {
      setIsProcessing(false);
      setActionModal(null);
    }
  };

  const handleIndividualAction = async (certificate, action) => {
    setIsProcessing(true);
    try {
      await updateCertificateStatus(certificate.id, action);
      toast.success(`Certificate ${action}`);
      const data = await getCertificates({ status: 'pending', department: departmentFilter || undefined });
      setCertificates(data);
    } catch (error) {
      toast.error(`Failed to ${action} certificate`);
    } finally {
      setIsProcessing(false);
      setActionModal(null);
    }
  };

  const handleDownload = async (certificate) => {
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

  const rowActions = (row) => {
    if (row.status === 'pending') {
      return (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => handleIndividualAction(row, 'approved')}
            className="p-1 rounded-lg bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50 transition-colors text-xs"
            title="Approve"
          >
            ✅
          </button>
          <button
            onClick={() => handleIndividualAction(row, 'rejected')}
            className="p-1 rounded-lg bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-900/50 transition-colors text-xs"
            title="Reject"
          >
            ❌
          </button>
          <button
            onClick={() => handleDownload(row)}
            className="p-1 rounded-lg hover:bg-secondary transition-colors text-xs"
            title="View/Download"
          >
            👁️
          </button>
        </div>
      );
    }
    return <span className="text-xs text-muted-foreground">{row.status}</span>;
  };

  const enhancedColumns = [
    // Selection column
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
        title="Certificate Approval Batch"
        subtitle="Approve or reject certificate requests"
        icon="📜"
        actions={
          <>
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
                onClick={() => setActionModal('batch')}
                disabled={isProcessing}
              >
                ✅ Approve Selected ({selectedIds.length})
              </button>
            )}
          </>
        }
      />

      <DataTable
        columns={enhancedColumns}
        data={certificates}
        isLoading={loading}
        searchPlaceholder="Search by student name or course..."
        emptyMessage="No pending certificate requests"
        pagination
        pageSize={10}
      />

      {/* Batch Approval Confirmation */}
      <ConfirmModal
        isOpen={actionModal === 'batch'}
        onClose={() => setActionModal(null)}
        onConfirm={handleBatchApprove}
        title="Batch Approve Certificates"
        message={`Are you sure you want to approve ${selectedIds.length} certificate(s)? This action will issue certificates to the students.`}
        confirmText="Approve All"
        type="success"
        isLoading={isProcessing}
      />
    </div>
  );
};

export default CertificateApprovalBatch;