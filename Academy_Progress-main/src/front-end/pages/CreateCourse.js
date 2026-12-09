import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Profile.css';
import './Courses.css';
import Navbar from '../components/Navbar';
import CourseForm from '../components/componentsCourses/CourseForm';

function CreateCourse() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    document.title = 'Add Course - Faculty of Science';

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
  }, [navigate]);

  function handleSignOut() {
    localStorage.removeItem('currentUser');
    navigate('/login');
  }

  async function handleCreate(formData) {
    const response = await fetch('https://acadmic-project-week2-final.vercel.app/api/courses', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...formData, userId: user._id }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Could not create the course.');
    }

    navigate(`/courses/${data._id}`);
  }

  if (!user) return null;

  return (
    <>
      <Navbar variant="authenticated" onSignOut={handleSignOut} />

      <div className="courses-page narrow-page">
        <Link to="/courses" className="back-link">
          ← Back to courses
        </Link>
        <h2>Add a New Course</h2>
        <CourseForm
          isEditing={false}
          onSubmit={handleCreate}
          submitLabel="Create Course"
        />
      </div>
    </>
  );
}

export default CreateCourse;
