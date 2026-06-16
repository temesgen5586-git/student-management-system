/**
 * ClassOfferingForm - Form for creating/editing class offerings (sections).
 * - Fields: course, section, semester, academicYear, teacher, room, schedule, capacity, status
 * - Validation: required fields, numeric capacity
 * - Supports both create and update modes
 */
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const ClassOfferingForm = ({ initialData, onSubmit, onCancel, isLoading = false }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: initialData || {
      course: '',
      section: '',
      semester: 'fall',
      academicYear: '',
      teacher: '',
      room: '',
      schedule: '',
      capacity: '',
      status: 'open',
    },
  });

  useEffect(() => {
    if (initialData) {
      reset(initialData);
    }
  }, [initialData, reset]);

  const onFormSubmit = async (data) => {
    try {
      await onSubmit(data);
    } catch (error) {
      toast.error(error.message || 'Something went wrong');
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Course */}
        <div>
          <label className="block text-sm font-medium mb-1">Course *</label>
          <select
            {...register('course', { required: 'Course is required' })}
            className={`input-field ${errors.course ? 'border-destructive' : ''}`}
          >
            <option value="">Select course</option>
            <option value="CS-301">CS-301 - Database Systems</option>
            <option value="CS-302">CS-302 - Operating Systems</option>
            <option value="CS-401">CS-401 - AI & ML</option>
            <option value="MATH-201">MATH-201 - Calculus</option>
          </select>
          {errors.course && (
            <p className="text-destructive text-xs mt-1">{errors.course.message}</p>
          )}
        </div>

        {/* Section */}
        <div>
          <label className="block text-sm font-medium mb-1">Section *</label>
          <input
            {...register('section', { required: 'Section is required' })}
            className={`input-field ${errors.section ? 'border-destructive' : ''}`}
            placeholder="A, B, C, or 1, 2, 3"
          />
          {errors.section && (
            <p className="text-destructive text-xs mt-1">{errors.section.message}</p>
          )}
        </div>

        {/* Semester */}
        <div>
          <label className="block text-sm font-medium mb-1">Semester *</label>
          <select
            {...register('semester', { required: 'Semester is required' })}
            className={`input-field ${errors.semester ? 'border-destructive' : ''}`}
          >
            <option value="fall">Fall</option>
            <option value="spring">Spring</option>
            <option value="summer">Summer</option>
            <option value="winter">Winter</option>
          </select>
          {errors.semester && (
            <p className="text-destructive text-xs mt-1">{errors.semester.message}</p>
          )}
        </div>

        {/* Academic Year */}
        <div>
          <label className="block text-sm font-medium mb-1">Academic Year *</label>
          <select
            {...register('academicYear', { required: 'Academic year is required' })}
            className={`input-field ${errors.academicYear ? 'border-destructive' : ''}`}
          >
            <option value="">Select year</option>
            <option value="2023-2024">2023-2024</option>
            <option value="2024-2025">2024-2025</option>
            <option value="2025-2026">2025-2026</option>
          </select>
          {errors.academicYear && (
            <p className="text-destructive text-xs mt-1">{errors.academicYear.message}</p>
          )}
        </div>

        {/* Teacher */}
        <div>
          <label className="block text-sm font-medium mb-1">Teacher *</label>
          <select
            {...register('teacher', { required: 'Teacher is required' })}
            className={`input-field ${errors.teacher ? 'border-destructive' : ''}`}
          >
            <option value="">Select teacher</option>
            <option value="John Smith">John Smith</option>
            <option value="Sarah Johnson">Sarah Johnson</option>
            <option value="Michael Brown">Michael Brown</option>
          </select>
          {errors.teacher && (
            <p className="text-destructive text-xs mt-1">{errors.teacher.message}</p>
          )}
        </div>

        {/* Room */}
        <div>
          <label className="block text-sm font-medium mb-1">Room</label>
          <input {...register('room')} className="input-field" placeholder="Room 201, Lab 3" />
        </div>

        {/* Schedule */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Schedule</label>
          <input
            {...register('schedule')}
            className="input-field"
            placeholder="Mon/Wed 10:00-11:30 AM"
          />
        </div>

        {/* Capacity */}
        <div>
          <label className="block text-sm font-medium mb-1">Capacity *</label>
          <input
            {...register('capacity', {
              required: 'Capacity is required',
              min: { value: 1, message: 'Minimum 1 student' },
            })}
            type="number"
            className={`input-field ${errors.capacity ? 'border-destructive' : ''}`}
            placeholder="30"
          />
          {errors.capacity && (
            <p className="text-destructive text-xs mt-1">{errors.capacity.message}</p>
          )}
        </div>

        {/* Status */}
        <div>
          <label className="block text-sm font-medium mb-1">Status</label>
          <select {...register('status')} className="input-field">
            <option value="open">Open</option>
            <option value="closed">Closed</option>
            <option value="cancelled">Cancelled</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t border-border">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Saving...' : initialData ? 'Update Offering' : 'Create Offering'}
        </button>
      </div>
    </form>
  );
};

export default ClassOfferingForm;