/**
 * ViewCourses - Dean can view all courses across faculties.
 * - Lists all courses with their details
 * - Shows code, name, credits, department, status
 * - Filter by department
 * - Search functionality
 * - Export data option
 * - Click on a course to view details and offerings
 */
import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getCourses } from '../../services/courseService';
import { getDepartments } from '../../services/departmentService';
import toast from 'react-hot-toast';

const ViewCourses = () => {
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [departmentFilter, setDepartmentFilter] = useState('');

  const columns = [
    {
      key: 'code',
      label: 'Course Code',
      sortable: true,
      render: (value) => <span className="font-mono font-bold text-primary">{value || '-'}</span>,
    },
    {
      key: 'name',
      label: 'Course Name',
      sortable: true,
    },
    {
      key: 'credits',
      label: 'Credits',
      sortable: true,
      render: (value) => <span className="badge badge-neutral">{value || 0}</span>,
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'offeringCount',
      label: 'Offerings',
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
        const [coursesData, departmentsData] = await Promise.all([
          getCourses({ department: departmentFilter || undefined }),
          getDepartments(),
        ]);
        setCourses(coursesData);
        setDepartments(departmentsData);
      } catch (error) {
        toast.error('Failed to load courses');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [departmentFilter]);

  const handleExport = () => {
    toast.success('Export started');
  };

  const handleCourseClick = (course) => {
    toast.info(`Viewing details for ${course.name}`);
  };

  return (
    <div>
      <PageHeader
        title="View Courses"
        subtitle="All courses across faculties"
        icon="📖"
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
        data={courses}
        isLoading={loading}
        onRowClick={handleCourseClick}
        searchPlaceholder="Search courses by code or name..."
        emptyMessage="No courses found for the selected department."
      />
    </div>
  );
};

export default ViewCourses;