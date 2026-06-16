/**
 * StudentForm - Form for creating/editing student records.
 * - Uses react-hook-form for validation and state management
 * - Handles both create and update modes
 * - Fields: firstName, lastName, email, phone, dateOfBirth, gender, address, department, program, academicYear, enrollmentDate
 * - Validation: required fields, email format, phone validation
 * - Dark mode compatible with input-field class
 */
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const StudentForm = ({ initialData, onSubmit, onCancel, isLoading = false }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    defaultValues: initialData || {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
      address: '',
      enrollmentDate: new Date().toISOString().split('T')[0],
      department: '',
      program: '',
      academicYear: '',
      status: 'active',
    },
  });

  // Reset form when initialData changes (editing mode)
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
        {/* First Name */}
        <div>
          <label className="block text-sm font-medium mb-1">First Name *</label>
          <input
            {...register('firstName', { required: 'First name is required' })}
            className={`input-field ${errors.firstName ? 'border-destructive' : ''}`}
            placeholder="John"
          />
          {errors.firstName && (
            <p className="text-destructive text-xs mt-1">{errors.firstName.message}</p>
          )}
        </div>

        {/* Last Name */}
        <div>
          <label className="block text-sm font-medium mb-1">Last Name *</label>
          <input
            {...register('lastName', { required: 'Last name is required' })}
            className={`input-field ${errors.lastName ? 'border-destructive' : ''}`}
            placeholder="Doe"
          />
          {errors.lastName && (
            <p className="text-destructive text-xs mt-1">{errors.lastName.message}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium mb-1">Email *</label>
          <input
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Invalid email address',
              },
            })}
            type="email"
            className={`input-field ${errors.email ? 'border-destructive' : ''}`}
            placeholder="john.doe@example.com"
          />
          {errors.email && (
            <p className="text-destructive text-xs mt-1">{errors.email.message}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium mb-1">Phone</label>
          <input
            {...register('phone', {
              pattern: {
                value: /^\+?[\d\s-]{10,}$/,
                message: 'Invalid phone number',
              },
            })}
            className={`input-field ${errors.phone ? 'border-destructive' : ''}`}
            placeholder="+1 234 567 8900"
          />
          {errors.phone && (
            <p className="text-destructive text-xs mt-1">{errors.phone.message}</p>
          )}
        </div>

        {/* Date of Birth */}
        <div>
          <label className="block text-sm font-medium mb-1">Date of Birth</label>
          <input
            {...register('dateOfBirth')}
            type="date"
            className="input-field"
          />
        </div>

        {/* Gender */}
        <div>
          <label className="block text-sm font-medium mb-1">Gender</label>
          <select {...register('gender')} className="input-field">
            <option value="">Select gender</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Address */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Address</label>
          <input
            {...register('address')}
            className="input-field"
            placeholder="123 Main St, City, Country"
          />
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
            <option value="economics">Economics</option>
          </select>
          {errors.department && (
            <p className="text-destructive text-xs mt-1">{errors.department.message}</p>
          )}
        </div>

        {/* Program */}
        <div>
          <label className="block text-sm font-medium mb-1">Program *</label>
          <select
            {...register('program', { required: 'Program is required' })}
            className={`input-field ${errors.program ? 'border-destructive' : ''}`}
          >
            <option value="">Select program</option>
            <option value="bsc">B.Sc.</option>
            <option value="msc">M.Sc.</option>
            <option value="phd">Ph.D.</option>
            <option value="btech">B.Tech</option>
            <option value="mtech">M.Tech</option>
            <option value="bba">BBA</option>
            <option value="mba">MBA</option>
          </select>
          {errors.program && (
            <p className="text-destructive text-xs mt-1">{errors.program.message}</p>
          )}
        </div>

        {/* Academic Year */}
        <div>
          <label className="block text-sm font-medium mb-1">Academic Year</label>
          <select {...register('academicYear')} className="input-field">
            <option value="">Select year</option>
            <option value="2023-2024">2023-2024</option>
            <option value="2024-2025">2024-2025</option>
            <option value="2025-2026">2025-2026</option>
          </select>
        </div>

        {/* Enrollment Date */}
        <div>
          <label className="block text-sm font-medium mb-1">Enrollment Date</label>
          <input
            {...register('enrollmentDate')}
            type="date"
            className="input-field"
          />
        </div>

        {/* Status */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Status</label>
          <select {...register('status')} className="input-field">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="graduated">Graduated</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 justify-end pt-4 border-t border-border">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Saving...' : initialData ? 'Update Student' : 'Create Student'}
        </button>
      </div>
    </form>
  );
};

export default StudentForm;