import { useState, useEffect } from 'react';
import Search from '../Search';
import CourseCard from '../CourseCard';
import editIcon from '../../../../photos/edit.png';

function CourseTable({ courseCode, catalogCourse, searchTerm, setSearchTerm }) {
  const [users, setUsers] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  const [editingCell, setEditingCell] = useState(null);
  const [editValue, setEditValue] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('https://acadmic-project-week2-final.vercel.app/api/users')
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => setUsers(data))
      .catch(() => setErrorMessage('Could not load the students.'));
  }, []);

  function findCourse(user) {
    return user.courses?.find((item) => item.course === courseCode);
  }

  function handleEdit(studentId, field, currentValue) {
    setEditingCell({ studentId, field });
    setEditValue(currentValue ?? '');
  }

  function handleCancel() {
    setEditingCell(null);
    setEditValue('');
  }

  async function handleSave(studentId, field) {
    try {
      setSaving(true);

      const url = `https://acadmic-project-week2-final.vercel.app/api/users/${encodeURIComponent(studentId)}/courses/${encodeURIComponent(courseCode)}`;

      const response = await fetch(url, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          field,
          value: editValue,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Update failed.');
      }

      setUsers((previousUsers) =>
        previousUsers.map((student) => {
          if (student._id !== studentId) return student;

          return {
            ...student,
            courses: student.courses.map((course) =>
              course.course === courseCode
                ? { ...course, [field]: data.course[field] }
                : course
            ),
          };
        })
      );

      handleCancel();
    } catch (error) {
      alert(error.message);
    } finally {
      setSaving(false);
    }
  }

  function renderEditableCell(student, course, field) {
    const isEditing =
      editingCell?.studentId === student._id && editingCell?.field === field;

    if (isEditing) {
      return (
        <td>
          <input
            type="text"
            value={editValue}
            onChange={(e) => setEditValue(e.target.value)}
          />

          <button
            onClick={() => handleSave(student._id, field)}
            disabled={saving}
          >
            Save
          </button>

          <button onClick={handleCancel} disabled={saving}>
            Cancel
          </button>
        </td>
      );
    }

    return (
      <td>
        {course[field]}{' '}
        <button
          type="button"
          onClick={() => handleEdit(student._id, field, course[field])}
          title={`Edit ${field}`}
        >
          <img src={editIcon} alt="Edit" className="edit-icon" />
        </button>
      </td>
    );
  }

  function renderContent() {
    if (errorMessage) return <p>{errorMessage}</p>;
    if (!users) return <p>Loading students...</p>;

    const students = users.filter(
      (user) => user.role === 'Student' && findCourse(user)
    );

    const filteredStudents = students.filter((student) => {
      const course = findCourse(student);

      return [
        student.universityId,
        student.fullName,
        course.attendance,
        course.grade,
      ].some((value) =>
        String(value ?? '')
          .toLowerCase()
          .includes(searchTerm.toLowerCase())
      );
    });

    if (filteredStudents.length === 0)
      return <p>No matching students found.</p>;

    return (
      <table>
        <thead>
          <tr>
            <th>Student ID</th>
            <th>Student Name</th>
            <th>Attendance</th>
            <th>Grade</th>
          </tr>
        </thead>

        <tbody>
          {filteredStudents.map((student) => {
            const course = findCourse(student);

            return (
              <tr key={student._id}>
                <td>{student.universityId}</td>
                <td>{student.fullName}</td>

                {renderEditableCell(student, course, 'attendance')}

                {renderEditableCell(student, course, 'grade')}
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  }

  return (
    <section className="course-table">
      <CourseCard code={courseCode} catalogCourse={catalogCourse} />

      <h2>
        Students in {courseCode}
        {catalogCourse?.name ? ` – ${catalogCourse.name}` : ''}
      </h2>

      <Search
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        title="Search Students"
        placeholder="Search by student name, ID, grade, attendance..."
      />

      {renderContent()}
    </section>
  );
}

export default CourseTable;
