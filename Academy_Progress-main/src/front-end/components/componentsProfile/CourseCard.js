import { Link } from 'react-router-dom';

// Card shown under a table when a course is clicked.
// `record` is the student's own record (optional); `catalogCourse` is the course
// from the catalog, which holds the up-to-date code and name.
function CourseCard({ code, catalogCourse, record, onClose }) {
  const name = catalogCourse?.name || record?.name || 'Name not available';

  return (
    <section className="course-info-card" aria-live="polite">
      <div className="course-info-header">
        <div>
          <span className="course-info-code">{code}</span>
          <h3>{name}</h3>
        </div>

        {onClose && (
          <button
            type="button"
            className="course-info-close"
            onClick={onClose}
            aria-label="Close course card"
            title="Close"
          >
            ×
          </button>
        )}
      </div>

      {record && (
        <dl className="course-info-stats">
          <div>
            <dt>Attendance</dt>
            <dd>{record.attendance}</dd>
          </div>
          <div>
            <dt>Current Grade</dt>
            <dd>{record.grade}</dd>
          </div>
          <div>
            <dt>Risk Status</dt>
            <dd>
              <span
                className={record.status === 'On Track' ? 'on-track' : 'warning'}
              >
                {record.status}
              </span>
            </dd>
          </div>
          <div className="course-info-plan">
            <dt>Advising Plan</dt>
            <dd>{record.plan}</dd>
          </div>
        </dl>
      )}

      {catalogCourse?._id && (
        <Link to={`/courses/${catalogCourse._id}`} className="view-link">
          View course page
        </Link>
      )}
    </section>
  );
}

export default CourseCard;
