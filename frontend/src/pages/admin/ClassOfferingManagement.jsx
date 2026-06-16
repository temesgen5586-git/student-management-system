import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getClassOfferings } from '../../services/classOfferingService';
import toast from 'react-hot-toast';

const ClassOfferingManagement = () => {
  const [offerings, setOfferings] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'course', label: 'Course' },
    { key: 'section', label: 'Section' },
    { key: 'semester', label: 'Semester' },
    { key: 'teacher', label: 'Teacher' },
    { key: 'capacity', label: 'Capacity' },
    { key: 'enrolled', label: 'Enrolled' },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'open' ? 'badge-success' : 'badge-danger'}`}>{v || 'Open'}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getClassOfferings();
        setOfferings(data);
      } catch (error) {
        toast.error('Failed to load class offerings');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Class Offerings" subtitle="Manage class sections" icon="📋" actions={<button className="btn-primary">+ Add Offering</button>} />
      <DataTable columns={columns} data={offerings} isLoading={loading} />
    </div>
  );
};

export default ClassOfferingManagement;