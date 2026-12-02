import { useState } from 'react';

// Lists students who have no advisor yet so the advisor can add more students.
function AddStudents({ students, onAddStudent }) {
  const [search, setSearch] = useState('');
  const [addingId, setAddingId] = useState(null);

  const shown = students.filter((student) =>
    [student.fullName, student.universityId].some((value) =>
      String(value ?? '').toLowerCase().includes(search.toLowerCase())
    )
  );

  async function handleAdd(studentId) {
    try {
      setAddingId(studentId);
      await onAddStudent(studentId);
    } finally {
      setAddingId(null);
    }
  }

  return (
    <section className="add-students">
      <h2>Add Students</h2>

      {students.length === 0 ? (
        <p>No more students are available to add.</p>
      ) : (
        <>
          <input
            type="text"
            className="add-students-search"
            placeholder="Search by student name or ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          {shown.length === 0 ? (
            <p>No matching students found.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Student ID</th>
                  <th>Student Name</th>
                  <th>Add</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((student) => (
                  <tr key={student._id}>
                    <td>{student.universityId}</td>
                    <td>{student.fullName}</td>
                    <td>
                      <button
                        type="button"
                        className="add-plan-button"
                        disabled={addingId === student._id}
                        onClick={() => handleAdd(student._id)}
                      >
                        {addingId === student._id ? 'Adding...' : 'Add'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}
    </section>
  );
}

export default AddStudents;
