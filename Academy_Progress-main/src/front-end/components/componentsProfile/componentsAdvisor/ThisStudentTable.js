import { useState, useEffect } from 'react';
import Search from '../Search';
import editIcon from '../../../../photos/edit.png';

function ThisStudentTable({
  student,
  searchTerm = '',
  setSearchTerm,
  reviewPlan = [],
  planFinalized = false,
  onTogglePlan,
}) {
  const [courses, setCourses] = useState([]);
  const [studentReviews, setStudentReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewError, setReviewError] = useState('');
  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);
  const studentId = student?._id;

  useEffect(() => {
    setCourses(student?.courses || []);
  }, [student]);

  useEffect(() => {
    let isCurrent = true;

    setStudentReviews([]);
    setReviewError('');

    if (!studentId) {
      setReviewsLoading(false);
      return () => {
        isCurrent = false;
      };
    }

    setReviewsLoading(true);
    fetch(`https://acadmic-project-week2-final.vercel.app/api/reviews/${encodeURIComponent(studentId)}`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.message || 'Could not load student reviews.');
        }
        return data;
      })
      .then((data) => {
        if (isCurrent) setStudentReviews(data.reviews || []);
      })
      .catch((error) => {
        if (isCurrent) setReviewError(error.message);
      })
      .finally(() => {
        if (isCurrent) setReviewsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [studentId]);

  const selectedCourses = student?.selectedCourses || [];
  const firstReview = studentReviews[studentReviews.length - 1];

  const displayedCourses = courses.filter((course) => {
    const isSelected = selectedCourses.includes(course.course);

    const matchesSearch = Object.values(course).some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );

    return isSelected && matchesSearch;
  });

  function handleEdit(courseCode, currentValue) {
    setEditingCell(courseCode);
    setEditValue(currentValue ?? '');
  }

  function handleCancel() {
    setEditingCell(null);
    setEditValue('');
  }

  async function handleSave(courseCode) {
    try {
      setSaving(true);

      const url = `https://acadmic-project-week2-final.vercel.app/api/users/${encodeURIComponent(
        student._id
      )}/courses/${encodeURIComponent(courseCode)}`;

      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          field: 'plan',
          value: editValue,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Update failed.');
      }

      setCourses((previousCourses) =>
        previousCourses.map((course) =>
          course.course === courseCode
            ? { ...course, plan: data.course.plan }
            : course
        )
      );

      handleCancel();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  function renderEditablePlan(course) {
    const isEditing = editingCell === course.course;

    if (isEditing) {
      return (
        <td>
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
          />

          <button
            type="button"
            onClick={() => handleSave(course.course)}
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
        {course.plan || 'No advising plan'}{' '}
        <button
          type="button"
          onClick={() => handleEdit(course.course, course.plan)}
          title="Edit Advising Plan"
        >
          <img src={editIcon} alt="Edit" className="edit-icon" />
        </button>
      </td>
    );
  }

  function renderPlanButton(course) {
    if (course.status !== 'Warning') return 'Not at risk';

    const inPlan = reviewPlan.some(
      (item) => item.student === student._id && item.course === course.course
    );

    return (
      <button
        type="button"
        className={inPlan ? 'remove-cart-button' : 'add-plan-button'}
        disabled={planFinalized}
        onClick={() => onTogglePlan(student, course.course, inPlan)}
      >
        {inPlan ? 'Remove from plan' : 'Add to plan'}
      </button>
    );
  }

    return (
      <div className="academic-progress">
        <section className="course-table">
          <h2>Academic Progress & Risk Thresholds</h2>
          <h3>{student?.fullName || student?.name}</h3>

          <Search searchTerm={searchTerm} onSearchChange={setSearchTerm} />

          {displayedCourses.length === 0 ? (
            <p>No matching courses found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Course</th>
                  <th>Attendance</th>
                  <th>Current Grade</th>
                  <th>Risk Status</th>
                  <th>Advising Plan</th>
                  <th>Review Plan</th>
                </tr>
              </thead>

              <tbody>
                {displayedCourses.map((course) => (
                  <tr key={course.course}>
                    <td>
                      {course.course}
                      {course.name && (
                        <span className="course-subtitle">{course.name}</span>
                      )}
                    </td>
                    <td>{course.attendance}</td>
                    <td>{course.grade}</td>
                    <td>
                      <span
                        className={
                          course.status === 'On Track' ? 'on-track' : 'warning'
                        }
                      >
                        {course.status}
                      </span>
                    </td>

                    {renderEditablePlan(course)}

                    <td>{renderPlanButton(course)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        {reviewsLoading && <p>Loading advising review...</p>}
        {reviewError && <p className="error-message">{reviewError}</p>}
        {firstReview && (
          <div className="review-history">
            <h4>Student advising review (first review submitted):</h4>
            <ul>
              <li>
                <p>{firstReview.review}</p>
                <small>
                  {new Date(firstReview.date).toLocaleDateString()}
                </small>
              </li>
            </ul>
          </div>
        )}
      </div>
    );
}

export default ThisStudentTable;
