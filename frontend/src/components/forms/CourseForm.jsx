/**
 * CourseForm - Form for creating/editing course records.
 * - Fields: code, name, description, credits, department, prerequisites, status
 * - Validation: required fields, numeric credits
 * - Supports both create and update modes
 */
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const CourseForm = ({ initialData, onSubmit, onCancel, isLoading = false }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: initialData || {
      code: '',
      name: '',
      description: '',
      credits: '',
      department: '',
      prerequisites: '',
      status: 'active',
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
        {/* Course Code */}
        <div>
          <label className="block text-sm font-medium mb-1">Course Code *</label>
          <input
            {...register('code', { required: 'Course code is required' })}
            className={`input-field ${errors.code ? 'border-destructive' : ''}`}
            placeholder="CS-301"
          />
          {errors.code && (
            <p className="text-destructive text-xs mt-1">{errors.code.message}</p>
          )}
        </div>

        {/* Course Name */}
        <div>
          <label className="block text-sm font-medium mb-1">Course Name *</label>
          <input
            {...register('name', { required: 'Course name is required' })}
            className={`input-field ${errors.name ? 'border-destructive' : ''}`}
            placeholder="Database Systems"
          />
          {errors.name && (
            <p className="text-destructive text-xs mt-1">{errors.name.message}</p>
          )}
        </div>

        {/* Description */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            {...register('description')}
            className="input-field"
            rows="3"
            placeholder="Course description..."
          />
        </div>

        {/* Credits */}
        <div>
          <label className="block text-sm font-medium mb-1">Credits *</label>
          <input
            {...register('credits', {
              required: 'Credits are required',
              min: { value: 1, message: 'Minimum 1 credit' },
              max: { value: 6, message: 'Maximum 6 credits' },
            })}
            type="number"
            className={`input-field ${errors.credits ? 'border-destructive' : ''}`}
            placeholder="3"
          />
          {errors.credits && (
            <p className="text-destructive text-xs mt-1">{errors.credits.message}</p>
          )}
        </div>

        {/* Department */}
        <div>
          <label className="block text-sm font-medium mb-1">Department *</label>
          <select
            {...register('department', { required: 'Department is required' })}
            className={`input-field ${errors.department ? 'border-destructive' : ''}`}
          >
            <option value="">Select department</option>
            <option value="computer-science">Computer Science</option>
            <option value="mathematics">Mathematics</option>
            <option value="physics">Physics</option>
            <option value="chemistry">Chemistry</option>
            <option value="biology">Biology</option>
            <option value="engineering">Engineering</option>
            <option value="business">Business Administration</option>
          </select>
          {errors.department && (
            <p className="text-destructive text-xs mt-1">{errors.department.message}</p>
          )}
        </div>

        {/* Prerequisites */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Prerequisites</label>
          <input
            {...register('prerequisites')}
            className="input-field"
            placeholder="CS-101, CS-102 (comma separated)"
          />
        </div>

        {/* Status */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Status</label>
          <select {...register('status')} className="input-field">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t border-border">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Saving...' : initialData ? 'Update Course' : 'Create Course'}
        </button>
      </div>
    </form>
  );
};

export default CourseForm;