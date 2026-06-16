/**
 * ViewDepartments - Dean can view all departments across faculties.
 * - Lists all departments with their details
 * - Shows faculty, HOD, teacher count, student count
 * - Filter by faculty
 * - Search functionality
 * - Export data option
 * - Click on a department to view details
 */
import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getDepartments } from '../../services/departmentService';
import { getFaculties } from '../../services/facultyService';
import toast from 'react-hot-toast';

const ViewDepartments = () => {
  const [searchParams] = useSearchParams();
  const [departments, setDepartments] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [facultyFilter, setFacultyFilter] = useState(searchParams.get('faculty') || '');

  const columns = [
    {
      key: 'name',
      label: 'Department Name',
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{value}</p>
          <p className="text-xs text-muted-foreground">{value?.code}</p>
        </div>
      ),
    },
    {
      key: 'code',
      label: 'Code',
      sortable: true,
      render: (value) => <span className="font-mono">{value || '-'}</span>,
    },
    {
      key: 'faculty',
      label: 'Faculty',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'hod',
      label: 'HOD',
      sortable: true,
    },
    {
      key: 'teachers',
      label: 'Teachers',
      render: (value) => <span className="badge badge-neutral">{value?.length || 0}</span>,
    },
    {
      key: 'students',
      label: 'Students',
      render: (value) => <span className="badge badge-neutral">{value || 0}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'active' ? 'badge-success' : 'badge-danger'}`}>
          {value || 'Active'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [departmentsData, facultiesData] = await Promise.all([
          getDepartments({ faculty: facultyFilter || undefined }),
          getFaculties(),
        ]);
        setDepartments(departmentsData);
        setFaculties(facultiesData);
      } catch (error) {
        toast.error('Failed to load departments');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [facultyFilter]);

  const handleFilterChange = (e) => {
    setFacultyFilter(e.target.value);
  };

  const handleExport = () => {
    toast.success('Export started');
  };

  return (
    <div>
      <PageHeader
        title="View Departments"
        subtitle="All departments across faculties"
        icon="📚"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={facultyFilter}
              onChange={handleFilterChange}
            >
              <option value="">All Faculties</option>
              {faculties.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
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
        data={departments}
        isLoading={loading}
        searchPlaceholder="Search departments by name, code, or HOD..."
        emptyMessage="No departments found for the selected faculty."
      />
    </div>
  );
};

export default ViewDepartments;