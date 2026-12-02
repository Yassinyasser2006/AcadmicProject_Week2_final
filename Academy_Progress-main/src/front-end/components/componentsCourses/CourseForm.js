import { useState } from 'react';

function CourseForm({ initialCourse = {}, isEditing, onSubmit, submitLabel }) {
  const [formData, setFormData] = useState({
    code: initialCourse.code || '',
    name: initialCourse.name || '',
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  function validateForm() {
    const newErrors = {};

    if (!formData.code.trim()) {
      newErrors.code = 'Course code is required';
    }
    if (!formData.name.trim()) {
      newErrors.name = 'Course name is required';
    }

    return newErrors;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setMessage('');

    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});

    try {
      setSaving(true);
      await onSubmit(formData);
    } catch (error) {
      setMessage(error.message);
      setSaving(false);
    }
  }

  return (
    <form className="course-form" onSubmit={handleSubmit}>
      {message && <p className="error-message">{message}</p>}

      <label className="form-label">Course Code</label>
      <input
        type="text"
        value={formData.code}
        disabled={isEditing}
        placeholder="e.g. CS401"
        onChange={(e) => {
          setFormData({ ...formData, code: e.target.value });
          setErrors({ ...errors, code: '' });
        }}
      />
      {errors.code && <p className="error-message">{errors.code}</p>}

      <label className="form-label">Course Name</label>
      <input
        type="text"
        value={formData.name}
        placeholder="Course name"
        onChange={(e) => {
          setFormData({ ...formData, name: e.target.value });
          setErrors({ ...errors, name: '' });
        }}
      />
      {errors.name && <p className="error-message">{errors.name}</p>}

      <button type="submit" className="finalize-register" disabled={saving}>
        {saving ? 'Saving...' : submitLabel}
      </button>
    </form>
  );
}

export default CourseForm;
