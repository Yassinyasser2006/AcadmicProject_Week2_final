import { useState } from 'react';
import ProfilePicture from './ProfilePicture';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function EditableProfileCard({
  person,
  onUploadPicture,
  onRemovePicture,
  inputId,
  onSave,
  extraFields = [],
}) {
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', department: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  function startEditing() {
    setForm({
      name: person.name || '',
      email: person.email || '',
      department: person.department === 'N/A' ? '' : person.department || '',
    });
    setError('');
    setIsEditing(true);
  }

  function cancelEditing() {
    setError('');
    setIsEditing(false);
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const name = form.name.trim();
    const email = form.email.trim();
    const department = form.department.trim();

    if (!name) {
      setError('Name cannot be empty.');
      return;
    }

    if (!EMAIL_REGEX.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    try {
      setSaving(true);
      await onSave({ name, email, department });
      setError('');
      setIsEditing(false);
    } catch (saveError) {
      setError(saveError.message || 'Could not save your profile.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="card">
      <ProfilePicture
        picture={person.profilePicture}
        onUpload={onUploadPicture}
        onRemove={onRemovePicture}
        inputId={inputId}
        onEdit={startEditing}
        isEditing={isEditing}
      />

      {isEditing ? (
        <form className="profile-edit-form" onSubmit={handleSubmit}>
          <label>
            Name
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              autoFocus
            />
          </label>

          <label>
            Email
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
            />
          </label>

          <label>
            Department
            <input
              type="text"
              name="department"
              value={form.department}
              onChange={handleChange}
            />
          </label>

          {error && <p className="error-message">{error}</p>}

          <div className="profile-edit-actions">
            <button type="submit" className="submit-button" disabled={saving}>
              {saving ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              className="secondary-button"
              onClick={cancelEditing}
              disabled={saving}
            >
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <>
          <h2>{person.name}</h2>

          <ul>
            <li>Role: {person.role}</li>
            <li>ID: {person.id}</li>
            <li>Department: {person.department || 'N/A'}</li>
            <li>Email: {person.email}</li>
            {extraFields.map((field) => (
              <li key={field.label}>
                {field.label}: {field.value}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default EditableProfileCard;
