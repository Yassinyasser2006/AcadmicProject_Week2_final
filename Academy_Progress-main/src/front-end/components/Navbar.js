import { Link } from 'react-router-dom';

function Navbar({ variant = 'home', onSignOut }) {
  return (
    <nav>
      <h1>Faculty of Science</h1>

      <div id="navbarLinksContainer">
        {variant === 'login' && (
          <>
            <Link id="signInNavBar" to="/login">
              Sign in
            </Link>
            <Link id="craeteAccountNavBar" to="/register">
              Create Account
            </Link>
          </>
        )}

        {variant === 'register' && (
          <>
            <Link id="signInNavBar" to="/register">
              Register
            </Link>
            <Link id="createAccountNavBar" to="/login">
              Sign in
            </Link>
          </>
        )}

        {variant === 'authenticated' && (
          <>
            <Link id="profileNavBar" to="/profile">
              Profile
            </Link>
            <Link id="coursesNavBar" to="/courses">
              Courses
            </Link>
            <button className="createAccountNavBar" onClick={onSignOut}>
              Sign out
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
