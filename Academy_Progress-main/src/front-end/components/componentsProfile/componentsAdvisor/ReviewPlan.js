// The advisor's single advising review plan: at-risk courses collected from
// the student tables. Courses can be removed until the plan is finalized.
import { useState } from 'react';
import editIcon from '../../../../photos/edit.png';

function ReviewPlan({
  plan = [],
  students = [],
  finalized,
  onRemove,
  onFinalize,
  onReopen,
  onPlanUpdated,
}) {
  const [editingItem, setEditingItem] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);

  function getLive(item) {
    const student = students.find((s) => s._id === item.student);
    const record = student?.courses?.find((c) => c.course === item.course);
    return {
      attendance: record?.attendance ?? item.attendance,
      grade: record?.grade ?? item.grade,
      plan: record?.plan ?? 'No advising plan',
    };
  }

  function handleEdit(item, planValue) {
    setEditingItem(`${item.student}-${item.course}`);
    setEditValue(planValue === 'No advising plan' ? '' : planValue);
  }

  function handleCancel() {
    setEditingItem(null);
    setEditValue('');
  }

  async function handleSave(item) {
    try {
      setSaving(true);

      const response = await fetch(
        `https://acadmic-project-week2-final.vercel.app/api/users/${encodeURIComponent(
          item.student
        )}/courses/${encodeURIComponent(item.course)}`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            field: 'plan',
            value: editValue,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Update failed.');
      }

      onPlanUpdated?.(item.student, item.course, data.course.plan);
      handleCancel();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  function renderEditablePlan(item, live) {
    const itemKey = `${item.student}-${item.course}`;
    const isEditing = editingItem === itemKey;

    if (isEditing) {
      return (
        <td>
          <input
            type="text"
            value={editValue}
            onChange={(event) => setEditValue(event.target.value)}
          />
          <button
            type="button"
            onClick={() => handleSave(item)}
            disabled={saving}
          >
            Save
          </button>
          <button type="button" onClick={handleCancel} disabled={saving}>
            Cancel
          </button>
        </td>
      );
    }

    return (
      <td>
        {live.plan || 'No advising plan'}{' '}
        {!finalized && (
          <button
            type="button"
            onClick={() => handleEdit(item, live.plan)}
            title="Edit Advising Plan"
          >
            <img src={editIcon} alt="Edit" className="edit-icon" />
          </button>
        )}
      </td>
    );
  }

  return (
    <section className="course-table review-plan">
      <h2>
        Advising Review Plan ({plan.length})
        {finalized && <span className="plan-badge">Finalized</span>}
      </h2>

      {plan.length === 0 ? (
        <p>
          No at-risk courses added yet. Use "Add to plan" next to a course with
          a Warning status.
        </p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Course</th>
              <th>Attendance</th>
              <th>Grade</th>
              <th>Advising Plan</th>
              {!finalized && <th>Remove</th>}
            </tr>
          </thead>
          <tbody>
            {plan.map((item) => {
              const live = getLive(item);

              return (
                <tr key={`${item.student}-${item.course}`}>
                  <td>
                    {item.studentName}
                    <span className="course-subtitle">
                      {item.studentUniversityId}
                    </span>
                  </td>
                  <td>
                    {item.course}
                    {item.courseName && (
                      <span className="course-subtitle">{item.courseName}</span>
                    )}
                  </td>
                  <td>{live.attendance}</td>
                  <td>{live.grade}</td>
                  {renderEditablePlan(item, live)}
                  {!finalized && (
                    <td>
                      <button
                        type="button"
                        className="remove-cart-button"
                        onClick={() => onRemove(item.student, item.course)}
                      >
                        Remove
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      {finalized ? (
        <button type="button" className="finalize-register" onClick={onReopen}>
          Reopen Plan
        </button>
      ) : (
        <button
          type="button"
          className="finalize-register"
          onClick={onFinalize}
          disabled={plan.length === 0}
        >
          Finalize Review Plan
        </button>
      )}
    </section>
  );
}

export default ReviewPlan;
