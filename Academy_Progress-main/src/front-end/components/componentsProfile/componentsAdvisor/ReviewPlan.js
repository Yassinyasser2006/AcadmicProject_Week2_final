// The advisor's single advising review plan: at-risk courses collected from
// the student tables. Courses can be removed until the plan is finalized.
function ReviewPlan({
  plan = [],
  students = [],
  finalized,
  onRemove,
  onFinalize,
  onReopen,
}) {
  function getLive(item) {
    const student = students.find((s) => s._id === item.student);
    const record = student?.courses?.find((c) => c.course === item.course);
    return {
      attendance: record?.attendance ?? item.attendance,
      grade: record?.grade ?? item.grade,
    };
  }

  return (
    <section className="review-plan">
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
