/**
 * FeeStructureForm - Form for creating/editing fee structures.
 * - Fields: program, academicYear, tuition, otherFees, total, paymentDeadline, paymentPlan, status
 * - Validation: required fields, numeric amounts
 * - Auto-calculates total from tuition + otherFees
 */
import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const FeeStructureForm = ({ initialData, onSubmit, onCancel, isLoading = false }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
    setValue,
  } = useForm({
    defaultValues: initialData || {
      program: '',
      academicYear: '',
      tuition: '',
      otherFees: '',
      total: '',
      paymentDeadline: '',
      paymentPlan: 'semester',
      status: 'active',
    },
  });

  const tuition = watch('tuition');
  const otherFees = watch('otherFees');

  // Auto-calculate total
  useEffect(() => {
    const t = parseFloat(tuition) || 0;
    const o = parseFloat(otherFees) || 0;
    const total = t + o;
    setValue('total', total > 0 ? total.toString() : '');
  }, [tuition, otherFees, setValue]);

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

        {/* Tuition */}
        <div>
          <label className="block text-sm font-medium mb-1">Tuition ($) *</label>
          <input
            {...register('tuition', {
              required: 'Tuition is required',
              min: { value: 0, message: 'Must be 0 or more' },
            })}
            type="number"
            step="0.01"
            className={`input-field ${errors.tuition ? 'border-destructive' : ''}`}
            placeholder="10000"
          />
          {errors.tuition && (
            <p className="text-destructive text-xs mt-1">{errors.tuition.message}</p>
          )}
        </div>

        {/* Other Fees */}
        <div>
          <label className="block text-sm font-medium mb-1">Other Fees ($)</label>
          <input
            {...register('otherFees', {
              min: { value: 0, message: 'Must be 0 or more' },
            })}
            type="number"
            step="0.01"
            className={`input-field ${errors.otherFees ? 'border-destructive' : ''}`}
            placeholder="500"
          />
          {errors.otherFees && (
            <p className="text-destructive text-xs mt-1">{errors.otherFees.message}</p>
          )}
        </div>

        {/* Total (auto-calculated) */}
        <div>
          <label className="block text-sm font-medium mb-1">Total ($) *</label>
          <input
            {...register('total', { required: 'Total is required' })}
            type="number"
            step="0.01"
            className="input-field bg-secondary/30"
            readOnly
            placeholder="Auto-calculated"
          />
        </div>

        {/* Payment Deadline */}
        <div>
          <label className="block text-sm font-medium mb-1">Payment Deadline</label>
          <input {...register('paymentDeadline')} type="date" className="input-field" />
        </div>

        {/* Payment Plan */}
        <div>
          <label className="block text-sm font-medium mb-1">Payment Plan</label>
          <select {...register('paymentPlan')} className="input-field">
            <option value="semester">Semester</option>
            <option value="annual">Annual</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
          </select>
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
          {isLoading ? 'Saving...' : initialData ? 'Update Fee Structure' : 'Create Fee Structure'}
        </button>
      </div>
    </form>
  );
};

export default FeeStructureForm;