import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import './Profile.css';
import './Courses.css';
import Navbar from '../components/Navbar';
import CourseReviews from '../components/componentsCourses/CourseReviews';
import { getAverageRating } from '../components/componentsCourses/courseHelpers';

function CourseDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [course, setCourse] = useState(null);
  const [cart, setCart] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    document.title = 'Course Details - Faculty of Science';

    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
      navigate('/login');
      return;
    }

    const parsedUser = JSON.parse(savedUser);
    setUser(parsedUser);

    fetch(`http://localhost:5001/api/courses/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => setCourse(data))
      .catch(() => setErrorMessage('Could not load this course.'));

    fetch(`http://localhost:5001/api/users/${parsedUser._id}`)
      .then((res) => res.json())
      .then((data) => {
        setCart(data.cart || []);
        setSelectedCourses(data.selectedCourses || []);
      })
      .catch(() => {
        setCart([]);
        setSelectedCourses([]);
      });
  }, [navigate, id]);

  function handleSignOut() {
    localStorage.removeItem('currentUser');
    navigate('/login');
  }

  async function handleToggleCart() {
    try {
      const isInCart = cart.includes(course.code);
      let response;

      if (isInCart) {
        response = await fetch(
          `http://localhost:5001/api/users/${user._id}/cart/${encodeURIComponent(course.code)}`,
          { method: 'DELETE' }
        );
      } else {
        response = await fetch(
          `http://localhost:5001/api/users/${user._id}/cart`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ courseCode: course.code }),
          }
        );
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not update the cart.');
      }

      setCart(data.cart);
    } catch (error) {
      alert(error.message);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${course.code}? It will also be removed from every student's and instructor's courses and carts.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(
        `http://localhost:5001/api/courses/${course._id}?userId=${user._id}`,
        { method: 'DELETE' }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete the course.');
      }

      navigate('/courses');
    } catch (error) {
      alert(error.message);
    }
  }

  if (!user) return null;

  if (errorMessage) {
    return (
      <>
        <Navbar variant="authenticated" onSignOut={handleSignOut} />
        <div className="courses-page">
          <p className="courses-message">{errorMessage}</p>
          <Link to="/courses" className="back-link">
            ← Back to courses
          </Link>
        </div>
      </>
    );
  }

  if (!course) return null;

  const average = getAverageRating(course.reviews);
  const canRegister = user.role === 'Student' || user.role === 'Instructor';
  const isRegistered = selectedCourses.includes(course.code);
  const isInCart = cart.includes(course.code);

  return (
    <>
      <Navbar onSignOut={handleSignOut} />

      <div className="courses-page">
        <Link to="/courses" className="back-link">
          ← Back to courses
        </Link>

        <section className="course-details">
          <div className="details-info">
            <h2>{course.code}</h2>
            <p className="course-name">{course.name}</p>
            <p className="course-meta">
              {average
                ? `Rating: ${average} / 5 (${course.reviews.length} reviews)`
                : 'No ratings yet'}
            </p>

            <div className="details-actions">
              {canRegister && isRegistered && (
                <span className="registered-label">
                  You are registered in this course
                </span>
              )}

              {canRegister && !isRegistered && (
                <button
                  type="button"
                  className="finalize-register"
                  onClick={handleToggleCart}
                >
                  {isInCart ? 'Remove from Cart' : 'Add to Cart'}
                </button>
              )}

              {canRegister && isInCart && !isRegistered && (
                <Link to="/profile" className="view-link">
                  Review cart in profile
                </Link>
              )}

              {user.role === 'Instructor' && (
                <>
                  <Link to={`/courses/${course._id}/edit`} className="view-link">
                    Edit Course
                  </Link>
                  <button
                    type="button"
                    className="danger-button"
                    onClick={handleDelete}
                  >
                    Delete Course
                  </button>
                </>
              )}
            </div>
          </div>
        </section>

        <CourseReviews course={course} user={user} onCourseUpdated={setCourse} />
      </div>
    </>
  );
}

export default CourseDetails;
