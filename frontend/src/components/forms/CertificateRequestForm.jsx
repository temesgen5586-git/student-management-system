/**
 * CertificateRequestForm - Form for students to request a certificate.
 * - Fields: course, certificateType, purpose, additionalInfo
 * - Validation: required fields
 * - Shows available courses for the student
 */
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const CertificateRequestForm = ({ initialData, onSubmit, onCancel, isLoading = false, courses = [] }) => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({
    defaultValues: initialData || {
      course: '',
      certificateType: 'course-completion',
      purpose: '',
      additionalInfo: '',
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
      <div className="grid grid-cols-1 gap-4">
        {/* Course Selection */}
        <div>
          <label className="block text-sm font-medium mb-1">Course *</label>
          <select
            {...register('course', { required: 'Course is required' })}
            className={`input-field ${errors.course ? 'border-destructive' : ''}`}
          >
            <option value="">Select a course</option>
            {courses.map((course, index) => (
              <option key={index} value={course.id || course}>
                {typeof course === 'string' ? course : course.name || course.title}
              </option>
            ))}
            {courses.length === 0 && (
              <option value="" disabled>No courses available</option>
            )}
          </select>
          {errors.course && (
            <p className="text-destructive text-xs mt-1">{errors.course.message}</p>
          )}
        </div>

        {/* Certificate Type */}
        <div>
          <label className="block text-sm font-medium mb-1">Certificate Type *</label>
          <select
            {...register('certificateType', { required: 'Certificate type is required' })}
            className={`input-field ${errors.certificateType ? 'border-destructive' : ''}`}
          >
            <option value="course-completion">Course Completion</option>
            <option value="academic-achievement">Academic Achievement</option>
            <option value="participation">Participation</option>
            <option value="internship">Internship</option>
            <option value="other">Other</option>
          </select>
          {errors.certificateType && (
            <p className="text-destructive text-xs mt-1">{errors.certificateType.message}</p>
          )}
        </div>

        {/* Purpose */}
        <div>
          <label className="block text-sm font-medium mb-1">Purpose</label>
          <input
            {...register('purpose')}
            className="input-field"
            placeholder="e.g., Job application, Higher education, Personal records"
          />
        </div>

        {/* Additional Info */}
        <div>
          <label className="block text-sm font-medium mb-1">Additional Information</label>
          <textarea
            {...register('additionalInfo')}
            className="input-field"
            rows="3"
            placeholder="Any additional details or special requirements..."
          />
        </div>
      </div>

      <div className="flex gap-3 justify-end pt-4 border-t border-border">
        <button type="button" onClick={onCancel} className="btn-secondary">
          Cancel
        </button>
        <button type="submit" disabled={isLoading} className="btn-primary">
          {isLoading ? 'Submitting...' : initialData ? 'Update Request' : 'Request Certificate'}
        </button>
      </div>
    </form>
  );
};

export default CertificateRequestForm;