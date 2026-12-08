import { Link } from 'react-router-dom';
import { getAverageRating } from './courseHelpers';

function CourseList({
  courses,
  canRegister = false,
  cart = [],
  selectedCourses = [],
  updatingCourseCode = null,
  onAddToCart,
  onRemoveFromCart,
}) {
  if (courses.length === 0) {
    return <p className="courses-message">No matching courses found.</p>;
  }

  return (
    <div className="course-list">
      {courses.map((course) => {
        const average = getAverageRating(course.reviews);
        const isRegistered = selectedCourses.includes(course.code);
        const isInCart = cart.includes(course.code);
        const isUpdating = updatingCourseCode === course.code;

        return (
          <article className="course-card" key={course._id}>
            <h3>{course.code}</h3>
            <p className="course-name">{course.name}</p>
            <p className="course-meta">
              {average ? `Rating: ${average} / 5` : 'No ratings yet'}
            </p>

            <div className="course-card-actions">
              <Link to={`/courses/${course._id}`} className="view-link">
                View Details
              </Link>

              {canRegister && isRegistered && (
                <button
                  type="button"
                  className="finalize-register course-card-btn"
                  disabled
                >
                  Registered
                </button>
              )}

              {canRegister && !isRegistered && isInCart && (
                <>
                  <button
                    type="button"
                    className="finalize-register course-card-btn"
                    disabled
                  >
                    Added to Cart
                  </button>
                  {onRemoveFromCart && (
                    <button
                      type="button"
                      className="remove-cart-button course-card-btn"
                      onClick={() => onRemoveFromCart(course.code)}
                      disabled={isUpdating}
                    >
                      {isUpdating ? 'Removing...' : 'Remove'}
                    </button>
                  )}
                </>
              )}

              {canRegister && !isRegistered && !isInCart && onAddToCart && (
                <button
                  type="button"
                  className="finalize-register course-card-btn"
                  onClick={() => onAddToCart(course.code)}
                  disabled={isUpdating}
                >
                  {isUpdating ? 'Adding...' : 'Add to Cart'}
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}

export default CourseList;
