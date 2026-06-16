/**
 * ViewFaculties - Dean can view all faculties in the institution.
 * - Lists all faculties with their details
 * - Shows number of departments and teachers per faculty
 * - Search and filter functionality
 * - Export data option
 * - Click on a faculty to view departments
 */
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getFaculties } from '../../services/facultyService';
import toast from 'react-hot-toast';

const ViewFaculties = () => {
  const navigate = useNavigate();
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);

  const columns = [
    {
      key: 'name',
      label: 'Faculty Name',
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
      key: 'dean',
      label: 'Dean',
      sortable: true,
    },
    {
      key: 'departments',
      label: 'Departments',
      render: (value) => <span className="badge badge-info">{value?.length || 0}</span>,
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
    const fetchFaculties = async () => {
      try {
        const data = await getFaculties();
        setFaculties(data);
      } catch (error) {
        toast.error('Failed to load faculties');
      } finally {
        setLoading(false);
      }
    };
    fetchFaculties();
  }, []);

  const handleRowClick = (faculty) => {
    navigate(`/dean/departments?faculty=${faculty.id}`);
  };

  const handleExport = () => {
    toast.success('Export started');
    // Implement export logic
  };

  return (
    <div>
      <PageHeader
        title="View Faculties"
        subtitle="All faculties in the institution"
        icon="🏛️"
        actions={
          <>
            <button className="btn-secondary" onClick={handleExport}>
              📊 Export
            </button>
            <button className="btn-primary" onClick={() => toast.info('Add faculty form coming soon')}>
              + Add Faculty
            </button>
          </>
        }
      />
      <DataTable
        columns={columns}
        data={faculties}
        isLoading={loading}
        onRowClick={handleRowClick}
        searchPlaceholder="Search faculties by name, code, or dean..."
        emptyMessage="No faculties found. Click 'Add Faculty' to create one."
      />
    </div>
  );
};

export default ViewFaculties;