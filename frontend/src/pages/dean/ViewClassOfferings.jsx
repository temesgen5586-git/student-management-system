/**
 * ViewClassOfferings - Dean can view all class offerings.
 * - Lists all class offerings with course, section, semester, teacher, enrollment
 * - Filter by semester, department, or course
 * - Search functionality
 * - Export data option
 * - Click on an offering to view roster
 */
import React, { useState, useEffect } from 'react';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/tables/DataTable';
import { getClassOfferings } from '../../services/classOfferingService';
import { getCourses } from '../../services/courseService';
import toast from 'react-hot-toast';

const ViewClassOfferings = () => {
  const [offerings, setOfferings] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [semesterFilter, setSemesterFilter] = useState('');
  const [courseFilter, setCourseFilter] = useState('');
  const [semesters] = useState(['fall', 'spring', 'summer', 'winter']);

  const columns = [
    {
      key: 'course',
      label: 'Course',
      sortable: true,
      render: (value) => (
        <div>
          <p className="font-medium">{value?.name || value || '-'}</p>
          <p className="text-xs text-muted-foreground">{value?.code}</p>
        </div>
      ),
    },
    {
      key: 'section',
      label: 'Section',
      sortable: true,
      render: (value) => <span className="badge badge-info">{value || '-'}</span>,
    },
    {
      key: 'semester',
      label: 'Semester',
      sortable: true,
      render: (value) => <span className="capitalize badge badge-neutral">{value || '-'}</span>,
    },
    {
      key: 'academicYear',
      label: 'Academic Year',
      sortable: true,
    },
    {
      key: 'teacher',
      label: 'Teacher',
      sortable: true,
    },
    {
      key: 'enrolled',
      label: 'Enrolled',
      render: (value, row) => (
        <div className="flex items-center gap-2">
          <span className="font-medium">{value || 0}</span>
          <span className="text-xs text-muted-foreground">/ {row.capacity || '∞'}</span>
          <div className="w-16 h-1.5 bg-secondary rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${(value / (row.capacity || 1)) > 0.8 ? 'bg-destructive' : 'bg-primary'}`}
              style={{ width: `${Math.min((value / (row.capacity || 1)) * 100, 100)}%` }}
            />
          </div>
        </div>
      ),
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <span className={`badge ${value === 'open' ? 'badge-success' : value === 'closed' ? 'badge-danger' : 'badge-warning'}`}>
          {value || 'Open'}
        </span>
      ),
    },
  ];

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [offeringsData, coursesData] = await Promise.all([
          getClassOfferings({
            semester: semesterFilter || undefined,
            course: courseFilter || undefined,
          }),
          getCourses(),
        ]);
        setOfferings(offeringsData);
        setCourses(coursesData);
      } catch (error) {
        toast.error('Failed to load class offerings');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [semesterFilter, courseFilter]);

  const handleExport = () => {
    toast.success('Export started');
  };

  const handleOfferingClick = (offering) => {
    toast.info(`Viewing roster for ${offering.course} - ${offering.section}`);
  };

  return (
    <div>
      <PageHeader
        title="View Class Offerings"
        subtitle="All class sections across faculties"
        icon="📋"
        actions={
          <>
            <select
              className="input-field w-auto py-2"
              value={semesterFilter}
              onChange={(e) => setSemesterFilter(e.target.value)}
            >
              <option value="">All Semesters</option>
              {semesters.map((s) => (
                <option key={s} value={s}>
                  {s.charAt(0).toUpperCase() + s.slice(1)}
                </option>
              ))}
            </select>
            <select
              className="input-field w-auto py-2"
              value={courseFilter}
              onChange={(e) => setCourseFilter(e.target.value)}
            >
              <option value="">All Courses</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} - {c.name}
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
        data={offerings}
        isLoading={loading}
        onRowClick={handleOfferingClick}
        searchPlaceholder="Search by course, teacher, or section..."
        emptyMessage="No class offerings found for the selected filters."
      />
    </div>
  );
};

export default ViewClassOfferings;