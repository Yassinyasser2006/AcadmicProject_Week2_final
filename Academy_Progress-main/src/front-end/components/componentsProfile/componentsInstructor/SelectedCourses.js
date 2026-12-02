function SelectedCourses({
  selectedCourses,
  catalog = [],
  activeCourse,
  onSelectCourse,
  onDeleteCourse,
}) {
  function handleDelete(courseCode) {
    const confirmed = window.confirm(
      `Are you sure you want to remove ${courseCode} from your courses?`
    );

    if (confirmed) {
      onDeleteCourse(courseCode);
    }
  }

  return (
    <section className="selected-courses">
      <h2>Your Courses</h2>

      {selectedCourses.length === 0 ? (
        <p>No courses selected yet.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Course Code</th>
              <th>Course Name</th>
              <th>Remove</th>
            </tr>
          </thead>
          <tbody>
            {selectedCourses.map((courseCode) => (
              <tr
                key={courseCode}
                className={activeCourse === courseCode ? 'active-course' : ''}
              >
                <td>
                  <button
                    className="course-link"
                    onClick={() => onSelectCourse(courseCode)}
                  >
                    {courseCode}
                  </button>
                </td>
                <td>
                  {catalog.find((course) => course.code === courseCode)?.name ||
                    '—'}
                </td>
                <td>
                  <button
                    type="button"
                    className="delete-course-button"
                    onClick={() => handleDelete(courseCode)}
                    title="Remove course"
                  >
                    🗑️
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default SelectedCourses;
