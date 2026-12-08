function SelectCourses({
  courses,
  catalog = [],
  cart,
  onToggleCourse,
  onRegister,
  errorMessage = '',
  successMessage = '',
  updatingCourseCode = null,
  isRegistering = false,
}) {
  function getCourseLabel(code) {
    const found =
      catalog.find((item) => item.code === code) ||
      courses.find((item) => item.code === code);
    return found ? `${code} - ${found.name}` : code;
  }

  return (
    <section className="select-courses">
      <h2>Select Courses</h2>

      {errorMessage && (
        <p className="error-message" role="alert">
          {errorMessage}
        </p>
      )}

      {successMessage && <p className="success-message">{successMessage}</p>}

      {courses.length === 0 ? (
        <p>No more courses are available for registration.</p>
      ) : (
        <ul>
          {courses.map((course) => {
            const inCart = cart.includes(course.code);
            const isUpdating = updatingCourseCode === course.code;

            return (
              <li key={course.code}>
                <label>
                  <input
                    type="checkbox"
                    checked={inCart}
                    disabled={isUpdating || isRegistering}
                    onChange={() => onToggleCourse(course.code)}
                  />
                  <span>
                    {course.code} - {course.name}
                  </span>
                  {inCart && (
                    <span className="in-cart-badge">Added to Cart</span>
                  )}
                </label>
              </li>
            );
          })}
        </ul>
      )}

      {(courses.length > 0 || cart.length > 0) && (
        <>
          <div className="cart-summary">
            <h3>Your Cart ({cart.length})</h3>

            {cart.length === 0 ? (
              <p>No courses added yet.</p>
            ) : (
              <ul className="cart-list">
                {cart.map((code) => {
                  const isUpdating = updatingCourseCode === code;

                  return (
                    <li key={code}>
                      <span>{getCourseLabel(code)}</span>
                      <button
                        type="button"
                        className="remove-cart-button"
                        onClick={() => onToggleCourse(code)}
                        disabled={isUpdating || isRegistering}
                      >
                        {isUpdating ? 'Removing...' : 'Remove'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <button
            type="button"
            className="finalize-register"
            onClick={onRegister}
            disabled={
              cart.length === 0 || isRegistering || updatingCourseCode !== null
            }
          >
            {isRegistering ? 'Registering...' : 'Register Selected Courses'}
          </button>
        </>
      )}
    </section>
  );
}

export default SelectCourses;
