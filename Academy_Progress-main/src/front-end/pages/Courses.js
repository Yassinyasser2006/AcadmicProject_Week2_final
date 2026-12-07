import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Profile.css';
import './Courses.css';
import Navbar from '../components/Navbar';
import Search from '../components/componentsProfile/Search';
import CourseList from '../components/componentsCourses/CourseList';

function Courses() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.title = 'Courses - Faculty of Science';

    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
      navigate('/login');
      return;
    }

    setUser(JSON.parse(savedUser));

    fetch('http://localhost:5001/api/courses')
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => setCourses(data))
      .catch(() => setErrorMessage('Could not load the courses.'));
  }, [navigate]);

  function handleSignOut() {
    localStorage.removeItem('currentUser');
    navigate('/login');
  }

  if (!user) return null;

  const filteredCourses = (courses || []).filter((course) => {
    return [course.code, course.name].some((value) =>
      String(value ?? '')
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    );
  });

  return (
    <>
      <Navbar variant="authenticated" onSignOut={handleSignOut} />

      <div className="courses-page">
        <div className="courses-header">
          <h2>Courses</h2>
          {user.role === 'Instructor' && (
            <Link to="/courses/new" className="primary-link">
              + Add Course
            </Link>
          )}
        </div>

        <Search
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          title="Search Courses"
          placeholder="Search by course code or name..."
        />

        {errorMessage ? (
          <p className="courses-message">{errorMessage}</p>
        ) : !courses ? (
          <p className="courses-message">Loading courses...</p>
        ) : (
          <CourseList courses={filteredCourses} />
        )}
      </div>
    </>
  );
}

export default Courses;
