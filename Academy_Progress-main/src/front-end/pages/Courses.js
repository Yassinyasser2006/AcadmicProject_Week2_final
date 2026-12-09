import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Profile.css';
import './Courses.css';
import Navbar from '../components/Navbar';
import Search from '../components/componentsProfile/Search';
import CourseList from '../components/componentsCourses/CourseList';
import {
  fetchUserById,
  addCourseToCart,
  removeCourseFromCart,
} from '../components/componentsCourses/cartApi';

function Courses() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [courses, setCourses] = useState(null);
  const [cart, setCart] = useState([]);
  const [selectedCourses, setSelectedCourses] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [cartError, setCartError] = useState('');
  const [updatingCourseCode, setUpdatingCourseCode] = useState(null);

  useEffect(() => {
    document.title = 'Courses - Faculty of Science';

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

    fetch('https://acadmic-project-week2-final.vercel.app/api/courses')
      .then((res) => {
        if (!res.ok) throw new Error('Request failed');
        return res.json();
      })
      .then((data) => setCourses(data))
      .catch(() => setErrorMessage('Could not load the courses.'));

    fetchUserById(parsedUser._id)
      .then((data) => {
        setUser(data);
        setCart(data.cart || []);
        setSelectedCourses(data.selectedCourses || []);
      })
      .catch((error) => {
        setCart([]);
        setSelectedCourses([]);
        setCartError(
          error.message || 'Could not load your cart from the server.'
        );
      });
  }, [navigate]);

  function handleSignOut() {
    localStorage.removeItem('currentUser');
    navigate('/login');
  }

  async function handleAddToCart(courseCode) {
    if (!user?._id) return;
    setCartError('');
    setUpdatingCourseCode(courseCode);

    try {
      const updatedCart = await addCourseToCart(user._id, courseCode);
      setCart(updatedCart);
    } catch (error) {
      setCartError(error.message);
    } finally {
      setUpdatingCourseCode(null);
    }
  }

  async function handleRemoveFromCart(courseCode) {
    if (!user?._id) return;
    setCartError('');
    setUpdatingCourseCode(courseCode);

    try {
      const updatedCart = await removeCourseFromCart(user._id, courseCode);
      setCart(updatedCart);
    } catch (error) {
      setCartError(error.message);
    } finally {
      setUpdatingCourseCode(null);
    }
  }

  if (!user) return null;

  const canRegister = user.role === 'Student' || user.role === 'Instructor';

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
          <div className="courses-header-actions">
            {canRegister && (
              <Link to="/profile" className="view-link">
                Cart ({cart.length})
              </Link>
            )}
            {user.role === 'Instructor' && (
              <Link to="/courses/new" className="primary-link">
                + Add Course
              </Link>
            )}
          </div>
        </div>

        <Search
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          title="Search Courses"
          placeholder="Search by course code or name..."
        />

        {cartError && (
          <p className="error-message courses-cart-error" role="alert">
            {cartError}
          </p>
        )}

        {errorMessage ? (
          <p className="courses-message">{errorMessage}</p>
        ) : !courses ? (
          <p className="courses-message">Loading courses...</p>
        ) : (
          <CourseList
            courses={filteredCourses}
            canRegister={canRegister}
            cart={cart}
            selectedCourses={selectedCourses}
            updatingCourseCode={updatingCourseCode}
            onAddToCart={handleAddToCart}
            onRemoveFromCart={handleRemoveFromCart}
          />
        )}
      </div>
    </>
  );
}

export default Courses;
