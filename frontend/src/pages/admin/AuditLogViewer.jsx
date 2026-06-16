import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getAuditLogs } from '../../services/auditService'; // assumed
import toast from 'react-hot-toast';

const AuditLogViewer = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'timestamp', label: 'Timestamp', render: (v) => new Date(v).toLocaleString() },
    { key: 'user', label: 'User' },
    { key: 'action', label: 'Action' },
    { key: 'details', label: 'Details' },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        // Mock: replace with actual API call
        const data = await getAuditLogs();
        setLogs(data);
      } catch (error) {
        toast.error('Failed to load audit logs');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Audit Log Viewer" subtitle="Track system activity" icon="🕵️" actions={<button className="btn-secondary">📊 Export</button>} />
      <DataTable columns={columns} data={logs} isLoading={loading} />
    </div>
  );
};

export default AuditLogViewer;