import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getAttendance } from '../../services/attendanceService';
import toast from 'react-hot-toast';

const AttendanceReports = () => {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    { key: 'student', label: 'Student' },
    { key: 'class', label: 'Class' },
    { key: 'date', label: 'Date', render: (v) => new Date(v).toLocaleDateString() },
    { key: 'status', label: 'Status', render: (v) => <span className={`badge ${v === 'present' ? 'badge-success' : v === 'absent' ? 'badge-danger' : 'badge-warning'}`}>{v}</span> },
  ];

  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getAttendance();
        setAttendance(data);
      } catch (error) {
        toast.error('Failed to load attendance');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  return (
    <div>
      <PageHeader title="Attendance Reports" subtitle="View all attendance records" icon="✅" actions={<button className="btn-secondary">📊 Export</button>} />
      <DataTable columns={columns} data={attendance} isLoading={loading} />
    </div>
  );
};

export default AttendanceReports;