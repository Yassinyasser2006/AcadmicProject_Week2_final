import { useState } from 'react';

function ProfilePicture({
  picture,
  onUpload,
  onRemove,
  inputId,
  onEdit,
  isEditing,
}) {
  const [preview, setPreview] = useState(null);
  const [message, setMessage] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const file = event.target.files[0];
    event.target.value = '';
    setMessage('');

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setMessage('Please choose an image file.');
      return;
    }

    if (file.size > 1000000) {
      setMessage('Image must be smaller than 1 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  }

  async function handleSave() {
    try {
      setSaving(true);
      await onUpload(preview);
      setPreview(null);
      setMessage('');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove() {
    try {
      setSaving(true);
      await onRemove();
      setPreview(null);
      setMessage('');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  }

  const shownPicture = preview || picture;

  return (
    <>
      {shownPicture ? (
        <img src={shownPicture} alt="Profile" />
      ) : (
        <div className="placeholder-image">No Profile Picture</div>
      )}

      <div className="picture-actions">
        <input
          type="file"
          id={inputId}
          accept="image/*"
          hidden
          onChange={handleChange}
        />

        {!isEditing && onEdit && (
          <button type="button" className="edit-button" onClick={onEdit}>
            Edit
          </button>
        )}

        {isEditing && (
          <>
            <label htmlFor={inputId} className="edit-button">
              {shownPicture ? 'Change Picture' : 'Add Picture'}
            </label>

            {shownPicture && !preview && (
              <button
                type="button"
                className="secondary-button"
                onClick={handleRemove}
                disabled={saving}
              >
                {saving ? 'Removing...' : 'Remove Picture'}
              </button>
            )}

            {preview && (
              <div className="picture-buttons">
                <button type="button" onClick={handleSave} disabled={saving}>
                  {saving ? 'Saving...' : 'Save Picture'}
                </button>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  disabled={saving}
                >
                  Cancel
                </button>
              </div>
            )}
          </>
        )}

        {message && <p className="error-message">{message}</p>}
      </div>
    </>
  );
}

export default ProfilePicture;
