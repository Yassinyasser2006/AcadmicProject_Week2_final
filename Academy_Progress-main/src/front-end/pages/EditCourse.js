import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import './Profile.css';
import './Courses.css';
import Navbar from '../components/Navbar';
import CourseForm from '../components/componentsCourses/CourseForm';

function EditCourse() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [course, setCourse] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.title = 'Edit Course - Faculty of Science';

    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(savedUser);

    if (parsedUser.role !== 'Instructor') {
      navigate('/courses');
      return;
    }

    setUser(parsedUser);

    fetch(`https://acadmic-project-week2-final.vercel.app/api/courses/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => setCourse(data))
      .catch(() => setErrorMessage('Could not load this course.'));
  }, [navigate, id]);

  function handleSignOut() {
    localStorage.removeItem('currentUser');
    navigate('/login');
  }

  async function handleUpdate(formData) {
    const response = await fetch(`https://acadmic-project-week2-final.vercel.app/api/courses/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...formData, userId: user._id }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not update the course.');
    }

    navigate(`/courses/${id}`);
  }

  if (!user) return null;

  return (
    <>
      <Navbar variant="authenticated" onSignOut={handleSignOut} />

      <div className="courses-page narrow-page">
        <Link to={`/courses/${id}`} className="back-link">
          ← Back to course
        </Link>
        <h2>Edit Course</h2>

        {errorMessage && <p className="courses-message">{errorMessage}</p>}

        {course && (
          <CourseForm
            initialCourse={course}
            isEditing={true}
            onSubmit={handleUpdate}
            submitLabel="Save Changes"
          />
        )}
      </div>
    </>
  );
}

export default EditCourse;
