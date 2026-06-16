/**
 * TeacherForm - Form for creating/editing teacher records.
 * - Fields: firstName, lastName, email, phone, dateOfBirth, gender, address, department, specialization, hireDate, qualifications, status
 * - Validation: required fields, email format
 * - Supports both create and update modes
 */
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const TeacherForm = ({ initialData, onSubmit, onCancel, isLoading = false }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: initialData || {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
      address: '',
      department: '',
      specialization: '',
      hireDate: new Date().toISOString().split('T')[0],
      qualifications: '',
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
            {...register('phone')}
            className="input-field"
            placeholder="+1 234 567 8900"
          />
        </div>

        {/* Date of Birth */}
        <div>
          <label className="block text-sm font-medium mb-1">Date of Birth</label>
          <input {...register('dateOfBirth')} type="date" className="input-field" />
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
          <input {...register('address')} className="input-field" placeholder="123 Main St, City" />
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

        {/* Specialization */}
        <div>
          <label className="block text-sm font-medium mb-1">Specialization</label>
          <input
            {...register('specialization')}
            className="input-field"
            placeholder="AI & ML, Data Science, etc."
          />
        </div>

        {/* Hire Date */}
        <div>
          <label className="block text-sm font-medium mb-1">Hire Date</label>
          <input {...register('hireDate')} type="date" className="input-field" />
        </div>

        {/* Qualifications */}
        <div>
          <label className="block text-sm font-medium mb-1">Qualifications</label>
          <input
            {...register('qualifications')}
            className="input-field"
            placeholder="PhD, MSc, etc."
          />
        </div>

        {/* Status */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Status</label>
          <select {...register('status')} className="input-field">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="on-leave">On Leave</option>
            <option value="retired">Retired</option>
          </select>
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t border-border">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Saving...' : initialData ? 'Update Teacher' : 'Create Teacher'}
        </button>
      </div>
    </form>
  );
};

export default TeacherForm;