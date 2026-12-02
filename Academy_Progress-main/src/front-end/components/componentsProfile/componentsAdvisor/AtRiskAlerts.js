// One combined list of every at-risk course across the advisor's students.
// Each row can be added to / removed from the advising review plan.
function AtRiskAlerts({
  alerts,
  reviewPlan = [],
  planFinalized,
  onTogglePlan,
  onRefresh,
  errorMessage,
}) {
  function isInPlan(alert) {
    return reviewPlan.some(
      (item) => item.student === alert.studentId && item.course === alert.course
    );
  }

  return (
    <section className="at-risk-alerts">
      <div className="alerts-header">
        <h2>
          At-Risk Alerts
          {alerts && <span className="alert-count">{alerts.length}</span>}
        </h2>
        <button type="button" className="view-link" onClick={onRefresh}>
          Refresh
        </button>
      </div>

      {errorMessage ? (
        <p>{errorMessage}</p>
      ) : !alerts ? (
        <p>Loading alerts...</p>
      ) : alerts.length === 0 ? (
        <p>No at-risk courses right now. Your students are on track.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Student</th>
              <th>Course</th>
              <th>Attendance</th>
              <th>Grade</th>
              <th>Why flagged</th>
              <th>Review Plan</th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((alert) => {
              const inPlan = isInPlan(alert);

              return (
                <tr key={`${alert.studentId}-${alert.course}`}>
                  <td>
                    {alert.studentName}
                    <span className="course-subtitle">
                      {alert.studentUniversityId}
                    </span>
                  </td>
                  <td>
                    {alert.course}
                    {alert.courseName && (
                      <span className="course-subtitle">{alert.courseName}</span>
                    )}
                  </td>
                  <td>{alert.attendance}</td>
                  <td>{alert.grade}</td>
                  <td>
                    <span className="warning">
                      {alert.reasons.join('; ')}
                    </span>
                  </td>
                  <td>
                    <button
                      type="button"
                      className={inPlan ? 'remove-cart-button' : 'add-plan-button'}
                      disabled={planFinalized}
                      onClick={() =>
                        onTogglePlan(
                          { _id: alert.studentId },
                          alert.course,
                          inPlan
                        )
                      }
                    >
                      {inPlan ? 'Remove from plan' : 'Add to plan'}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </section>
  );
}

export default AtRiskAlerts;
