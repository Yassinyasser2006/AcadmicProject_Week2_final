import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import './Profile.css';
import './Courses.css';
import Navbar from '../components/Navbar';
import CourseReviews from '../components/componentsCourses/CourseReviews';
import { getAverageRating } from '../components/componentsCourses/courseHelpers';
import {
  fetchUserById,
  addCourseToCart,
  removeCourseFromCart,
} from '../components/componentsCourses/cartApi';

function CourseDetails() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [course, setCourse] = useState(null);
  const [cart, setCart] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [errorMessage, setErrorMessage] = useState('');
  const [actionError, setActionError] = useState('');
  const [cartLoading, setCartLoading] = useState(false);

  useEffect(() => {
    document.title = 'Course Details - Faculty of Science';

    const savedUser = localStorage.getItem('currentUser');
    if (!savedUser) {
      navigate('/login');
      return;
    }

    let parsedUser;
    try {
      parsedUser = JSON.parse(savedUser);
    } catch {
      localStorage.removeItem('currentUser');
      navigate('/login');
      return;
    }

    if (!parsedUser?._id) {
      navigate('/login');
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

    fetchUserById(parsedUser._id)
      .then((data) => {
        setUser(data);
        setCart(data.cart || []);
        setSelectedCourses(data.selectedCourses || []);
      })
      .catch((error) => {
        setCart([]);
        setSelectedCourses([]);
        setActionError(
          error.message || 'Could not load your cart from the server.'
        );
      });
  }, [navigate, id]);

  function handleSignOut() {
    localStorage.removeItem('currentUser');
    navigate('/login');
  }

  async function handleAddToCart() {
    if (!user?._id || !course?.code) return;
    setActionError('');
    setCartLoading(true);

    try {
      const updatedCart = await addCourseToCart(user._id, course.code);
      setCart(updatedCart);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setCartLoading(false);
    }
  }

  async function handleRemoveFromCart() {
    if (!user?._id || !course?.code) return;
    setActionError('');
    setCartLoading(true);

    try {
      const updatedCart = await removeCourseFromCart(user._id, course.code);
      setCart(updatedCart);
    } catch (error) {
      setActionError(error.message);
    } finally {
      setCartLoading(false);
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${course.code}? It will also be removed from every student's and instructor's courses and carts.`
    );

    if (!confirmed) return;

    setActionError('');

    try {
      const response = await fetch(
        `https://acadmic-project-week2-final.vercel.app/api/courses/${course._id}?userId=${user._id}`,
        { method: 'DELETE' }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not delete the course.');
      }

      navigate('/courses');
    } catch (error) {
      setActionError(error.message);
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
      <Navbar variant="authenticated" onSignOut={handleSignOut} />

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

              {canRegister && !isRegistered && !isInCart && (
                <button
                  type="button"
                  className="finalize-register"
                  onClick={handleAddToCart}
                  disabled={cartLoading}
                >
                  {cartLoading ? 'Adding...' : 'Add to Cart'}
                </button>
              )}

              {canRegister && !isRegistered && isInCart && (
                <>
                  <button
                    type="button"
                    className="finalize-register"
                    disabled
                  >
                    Added to Cart
                  </button>
                  <button
                    type="button"
                    className="remove-cart-button"
                    onClick={handleRemoveFromCart}
                    disabled={cartLoading}
                  >
                    {cartLoading ? 'Removing...' : 'Remove from Cart'}
                  </button>
                  <Link to="/profile" className="view-link">
                    Review cart in profile
                  </Link>
                </>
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

            {actionError && (
              <p className="error-message" role="alert">
                {actionError}
              </p>
            )}
          </div>
        </section>

        <CourseReviews course={course} user={user} onCourseUpdated={setCourse} />
      </div>
    </>
  );
}

export default CourseDetails;
