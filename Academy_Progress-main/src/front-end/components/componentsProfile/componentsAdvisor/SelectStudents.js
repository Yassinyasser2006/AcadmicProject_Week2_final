function SelectStudents({
  students,
  draftStudents,
  isFinalized,
  onToggleStudent,
  onFinalizeSelection,
}) {
  return (
    <section className="select-courses">
      <h2>Select Students</h2>

      {students.length === 0 ? (
        <p>No students are assigned to you yet.</p>
      ) : (
        <>
          <ul>
            {students.map((student) => (
              <li key={student._id}>
                <label>
                  <input
                    type="checkbox"
                    checked={draftStudents.includes(student._id)}
                    disabled={isFinalized}
                    onChange={() => onToggleStudent(student._id)}
                  />
                  {student.fullName}
                </label>
              </li>
            ))}
          </ul>

          {!isFinalized && (
            <button
              type="button"
              className="finalize-register"
              onClick={onFinalizeSelection}
            >
              Finalize Registration
            </button>
          )}

          {isFinalized && <p>Student selection has been finalized.</p>}
        </>
      )}
    </section>
  );
}

export default SelectStudents;
