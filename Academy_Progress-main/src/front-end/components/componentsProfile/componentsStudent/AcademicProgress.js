import { useState } from 'react';
import Search from '../Search';
import CourseCard from '../CourseCard';

function AcademicProgress({
  courses = [],
  selectedCourses = [],
  catalog = [],
  searchTerm = '',
  setSearchTerm,
  onDeleteCourse,
}) {

  const [deletingCourse, setDeletingCourse] = useState(null);
  const [activeCode, setActiveCode] = useState(null);

  const displayedCourses = courses.filter((course) => {
    const isSelected = selectedCourses.includes(course.course);

    const matchesSearch = Object.values(course).some((value) =>
      String(value).toLowerCase().includes(searchTerm.toLowerCase())
    );

    return isSelected && matchesSearch;
  });

  async function handleDelete(courseCode) {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${courseCode} from your registered courses?`
    );

    if (!confirmed) return;

    try {
      setDeletingCourse(courseCode);
      await onDeleteCourse(courseCode);
      setActiveCode((current) => (current === courseCode ? null : current));
    } finally {
      setDeletingCourse(null);
    }
  }

  function getName(course) {
    const fromCatalog = catalog.find((item) => item.code === course.course);
    return fromCatalog?.name || course.name || '';
  }

  const activeRecord = courses.find(
    (course) => course.course === activeCode && selectedCourses.includes(course.course)
  );

  return (
    <div className="academic-progress">
      <h2>Academic Progress & Risk Thresholds</h2>
      <Search searchTerm={searchTerm} onSearchChange={setSearchTerm} />
      {displayedCourses.length === 0 ? (
        <p>
          {selectedCourses.length === 0
            ? 'You are not registered in any courses yet.'
            : 'No matching courses found.'}
        </p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Course</th>
              <th>Attendance</th>
              <th>Current Grade</th>
              <th>Risk Status</th>
              <th>Advising Plan</th>
              <th>Delete</th>
            </tr>
          </thead>

          <tbody>
            {displayedCourses.map((course) => (
              <tr key={course.course}>
                <td>
                  <button
                    type="button"
                    className={`course-link ${
                      activeCode === course.course ? 'active-link' : ''
                    }`}
                    onClick={() =>
                      setActiveCode((current) =>
                        current === course.course ? null : course.course
                      )
                    }
                    title="Show course details"
                  >
                    {course.course}
                  </button>
                  {getName(course) && (
                    <span className="course-subtitle">{getName(course)}</span>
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
                <td>{course.plan}</td>
                <td>
                  <button
                    type="button"
                    className="delete-course-button"
                    onClick={() => handleDelete(course.course)}
                    disabled={deletingCourse === course.course}
                    title="Delete course"
                  >
                    {deletingCourse === course.course ? 'Deleting...' : '🗑️'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {activeRecord && (
        <CourseCard
          code={activeRecord.course}
          record={activeRecord}
          catalogCourse={catalog.find((item) => item.code === activeRecord.course)}
          onClose={() => setActiveCode(null)}
        />
      )}
    </div>
  );
}

export default AcademicProgress;
