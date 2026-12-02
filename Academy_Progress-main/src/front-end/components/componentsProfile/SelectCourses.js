function SelectCourses({ courses, cart, onToggleCourse, onRegister }) {
  return (
    <section className="select-courses">
      <h2>Select Courses</h2>

      {courses.length === 0 ? (
        <p>No more courses are available for registration.</p>
      ) : (
        <>
          <ul>
            {courses.map((course) => (
              <li key={course.code}>
                <label>
                  <input
                    type="checkbox"
                    checked={cart.includes(course.code)}
                    onChange={() => onToggleCourse(course.code)}
                  />
                  {course.code} - {course.name}
                </label>
              </li>
            ))}
          </ul>

          <div className="cart-summary">
            <h3>Your Cart ({cart.length})</h3>

            {cart.length === 0 ? (
              <p>No courses added yet.</p>
            ) : (
              <ul className="cart-list">
                {cart.map((code) => (
                  <li key={code}>
                    <span>{code}</span>
                    <button
                      type="button"
                      className="remove-cart-button"
                      onClick={() => onToggleCourse(code)}
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <button
            type="button"
            className="finalize-register"
            onClick={onRegister}
            disabled={cart.length === 0}
          >
            Register Selected Courses
          </button>
        </>
      )}
    </section>
  );
}

export default SelectCourses;
