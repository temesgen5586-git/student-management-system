/**
 * LeaveRequestForm - Form for submitting leave requests.
 * - Fields: type, from, to, reason, alternativeContact
 * - Validation: required fields, date range validation (to >= from)
 * - Used by teachers and staff
 */
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const LeaveRequestForm = ({ initialData, onSubmit, onCancel, isLoading = false }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm({
    defaultValues: initialData || {
      type: 'annual',
      from: '',
      to: '',
      reason: '',
      alternativeContact: '',
    },
  });

  const fromDate = watch('from');

  useEffect(() => {
    if (initialData) {
      reset(initialData);
    }
  }, [initialData, reset]);

  const onFormSubmit = async (data) => {
    // Validate date range
    if (new Date(data.to) < new Date(data.from)) {
      toast.error('End date must be after start date');
      return;
    }
    try {
      await onSubmit(data);
    } catch (error) {
      toast.error(error.message || 'Something went wrong');
    }
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Leave Type */}
        <div>
          <label className="block text-sm font-medium mb-1">Leave Type *</label>
          <select
            {...register('type', { required: 'Leave type is required' })}
            className={`input-field ${errors.type ? 'border-destructive' : ''}`}
          >
            <option value="annual">Annual Leave</option>
            <option value="sick">Sick Leave</option>
            <option value="casual">Casual Leave</option>
            <option value="maternity">Maternity Leave</option>
            <option value="paternity">Paternity Leave</option>
            <option value="unpaid">Unpaid Leave</option>
          </select>
          {errors.type && (
            <p className="text-destructive text-xs mt-1">{errors.type.message}</p>
          )}
        </div>

        {/* From Date */}
        <div>
          <label className="block text-sm font-medium mb-1">From *</label>
          <input
            {...register('from', { required: 'Start date is required' })}
            type="date"
            className={`input-field ${errors.from ? 'border-destructive' : ''}`}
          />
          {errors.from && (
            <p className="text-destructive text-xs mt-1">{errors.from.message}</p>
          )}
        </div>

        {/* To Date */}
        <div>
          <label className="block text-sm font-medium mb-1">To *</label>
          <input
            {...register('to', {
              required: 'End date is required',
              validate: (value) => {
                if (!fromDate) return true;
                return new Date(value) >= new Date(fromDate) || 'End date must be after start date';
              },
            })}
            type="date"
            className={`input-field ${errors.to ? 'border-destructive' : ''}`}
          />
          {errors.to && (
            <p className="text-destructive text-xs mt-1">{errors.to.message}</p>
          )}
        </div>

        {/* Alternative Contact */}
        <div>
          <label className="block text-sm font-medium mb-1">Alternative Contact</label>
          <input
            {...register('alternativeContact')}
            className="input-field"
            placeholder="+1 234 567 8900"
          />
        </div>

        {/* Reason */}
        <div className="md:col-span-2">
          <label className="block text-sm font-medium mb-1">Reason *</label>
          <textarea
            {...register('reason', { required: 'Reason is required' })}
            className={`input-field ${errors.reason ? 'border-destructive' : ''}`}
            rows="3"
            placeholder="Please provide a brief reason for your leave request..."
          />
          {errors.reason && (
            <p className="text-destructive text-xs mt-1">{errors.reason.message}</p>
          )}
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t border-border">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Submitting...' : initialData ? 'Update Request' : 'Submit Request'}
        </button>
      </div>
    </form>
  );
};

export default LeaveRequestForm;