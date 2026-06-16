/**
 * GradeEntryModal - Modal for entering/editing student grades.
 * - Shows student name, course, and grade fields
 * - Supports letter grades (A+, A, A-, etc.) and percentage
 * - Optional comments/feedback field
 * - Loading state for save operations
 * - Validates grade input
 */
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GRADE_LETTERS } from '../../utils/constants';
import toast from 'react-hot-toast';

const GradeEntryModal = ({
  isOpen,
  onClose,
  onSave,
  gradeData = null,
  isLoading = false,
}) => {
  const [grade, setGrade] = useState('');
  const [percentage, setPercentage] = useState('');
  const [comments, setComments] = useState('');
  const [gradeType, setGradeType] = useState('letter'); // 'letter' or 'percentage'
  const modalRef = useRef(null);

  // Initialize form when gradeData changes or modal opens
  useEffect(() => {
    if (isOpen && gradeData) {
      setGrade(gradeData.grade || '');
      setPercentage(gradeData.percentage?.toString() || '');
      setComments(gradeData.comments || '');
      setGradeType(gradeData.gradeType || 'letter');
    } else if (isOpen) {
      // Reset for new entry
      setGrade('');
      setPercentage('');
      setComments('');
      setGradeType('letter');
    }
  }, [isOpen, gradeData]);

  // Focus management
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => {
        const firstInput = modalRef.current?.querySelector('input, select, textarea');
        if (firstInput) firstInput.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validation
    if (gradeType === 'letter') {
      if (!grade) {
        toast.error('Please select a grade');
        return;
      }
    } else {
      const numPercentage = parseFloat(percentage);
      if (isNaN(numPercentage) || numPercentage < 0 || numPercentage > 100) {
        toast.error('Please enter a valid percentage (0-100)');
        return;
      }
    }

    const payload = {
      grade: gradeType === 'letter' ? grade : null,
      percentage: gradeType === 'percentage' ? parseFloat(percentage) : null,
      gradeType,
      comments: comments || null,
    };

    try {
      await onSave(payload);
    } catch (error) {
      toast.error(error.message || 'Failed to save grade');
    }
  };

  const studentName = gradeData?.studentName || gradeData?.student || 'Student';
  const courseName = gradeData?.courseName || gradeData?.course || 'Course';
  const semester = gradeData?.semester || 'Current';

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          className="bg-card rounded-2xl shadow-2xl max-w-md w-full border border-border overflow-hidden"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-border bg-secondary/20">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">
                {gradeData?.id ? 'Edit Grade' : 'Enter Grade'}
              </h3>
              <button
                onClick={onClose}
                className="p-1 rounded-lg hover:bg-secondary transition-colors text-muted-foreground hover:text-foreground"
              >
                ✕
              </button>
            </div>
            <div className="mt-1">
              <p className="text-sm font-medium">{studentName}</p>
              <p className="text-xs text-muted-foreground">{courseName} • {semester}</p>
            </div>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {/* Grade Type Toggle */}
            <div>
              <label className="block text-sm font-medium mb-1">Grade Type</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setGradeType('letter')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    gradeType === 'letter'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  Letter Grade
                </button>
                <button
                  type="button"
                  onClick={() => setGradeType('percentage')}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                    gradeType === 'percentage'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary hover:bg-secondary/80'
                  }`}
                >
                  Percentage
                </button>
              </div>
            </div>

            {/* Grade Input */}
            <div>
              <label className="block text-sm font-medium mb-1">
                {gradeType === 'letter' ? 'Grade' : 'Percentage (%)'}
              </label>
              {gradeType === 'letter' ? (
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="input-field"
                  required
                >
                  <option value="">Select grade</option>
                  {GRADE_LETTERS.map((letter) => (
                    <option key={letter} value={letter}>{letter}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={percentage}
                  onChange={(e) => setPercentage(e.target.value)}
                  className="input-field"
                  placeholder="Enter percentage (0-100)"
                  required
                />
              )}
            </div>

            {/* Comments */}
            <div>
              <label className="block text-sm font-medium mb-1">Comments / Feedback</label>
              <textarea
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                className="input-field"
                rows="3"
                placeholder="Additional comments about student performance..."
              />
            </div>

            {/* Footer Actions */}
            <div className="flex gap-3 justify-end pt-4 border-t border-border">
              <button type="button" onClick={onClose} className="btn-secondary" disabled={isLoading}>
                Cancel
              </button>
              <button type="submit" className="btn-primary" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin inline-block mr-2"></span>
                    Saving...
                  </>
                ) : gradeData?.id ? (
                  'Update Grade'
                ) : (
                  'Save Grade'
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default GradeEntryModal;