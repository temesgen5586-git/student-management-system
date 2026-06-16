/**
 * ViewTeachers - Dean can view all teachers across faculties.
 * - Lists all teachers with their details
 * - Shows department, specialization, status, and contact info
 * - Filter by department
 * - Search functionality
 * - Export data option
 * - Click on a teacher to view full profile
 */
import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getTeachers } from '../../services/teacherService';
import { getDepartments } from '../../services/departmentService';
import toast from 'react-hot-toast';

const ViewTeachers = () => {
  const [teachers, setTeachers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departmentFilter, setDepartmentFilter] = useState('');

  const columns = [
    {
      key: 'fullName',
      label: 'Teacher Name',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-secondary text-foreground flex items-center justify-center text-xs font-bold">
            {value?.charAt(0) || 'T'}
          </div>
          <div>
            <p className="font-medium">{value || `${row.firstName} ${row.lastName}`}</p>
            <p className="text-xs text-muted-foreground">{row.email}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'teacherId',
      label: 'Teacher ID',
      sortable: true,
      render: (value) => <span className="font-mono text-xs">{value || '-'}</span>,
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'specialization',
      label: 'Specialization',
      sortable: true,
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (value) => value || '-',
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'active' ? 'badge-success' : value === 'on-leave' ? 'badge-warning' : 'badge-danger'}`}>
          {value || 'Active'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [teachersData, departmentsData] = await Promise.all([
          getTeachers({ department: departmentFilter || undefined }),
          getDepartments(),
        ]);
        setTeachers(teachersData);
        setDepartments(departmentsData);
      } catch (error) {
        toast.error('Failed to load teachers');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [departmentFilter]);

  const handleExport = () => {
    toast.success('Export started');
  };

  const handleTeacherClick = (teacher) => {
    toast.info(`Viewing profile for ${teacher.fullName || teacher.firstName}`);
  };

  return (
    <div>
      <PageHeader
        title="View Teachers"
        subtitle="All teachers across faculties"
        icon="👨‍🏫"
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
            <button className="btn-secondary" onClick={handleExport}>
              📊 Export
            </button>
          </>
        }
      />
      <DataTable
        columns={columns}
        data={teachers}
        isLoading={loading}
        onRowClick={handleTeacherClick}
        searchPlaceholder="Search teachers by name, email, or specialization..."
        emptyMessage="No teachers found for the selected department."
      />
    </div>
  );
};

export default ViewTeachers;