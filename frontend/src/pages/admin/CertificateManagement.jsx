import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getCertificates } from '../../services/certificateService';
import toast from 'react-hot-toast';

const CertificateManagement = () => {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'student', label: 'Student' },
    { key: 'course', label: 'Course' },
    { key: 'issueDate', label: 'Issue Date', render: (v) => new Date(v).toLocaleDateString() },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'issued' ? 'badge-success' : v === 'pending' ? 'badge-warning' : 'badge-danger'}`}>{v}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getCertificates();
        setCertificates(data);
      } catch (error) {
        toast.error('Failed to load certificates');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Certificate Management" subtitle="Manage certificates" icon="📜" actions={<button className="btn-primary">Issue Certificate</button>} />
      <DataTable columns={columns} data={certificates} isLoading={loading} />
    </div>
  );
};

export default CertificateManagement;