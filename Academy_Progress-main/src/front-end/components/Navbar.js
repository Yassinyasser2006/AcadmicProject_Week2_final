import { NavLink } from 'react-router-dom';
import './Navbar.css';

function Navbar({ variant = 'home', onSignOut }) {
  return (
    <nav>
      <h1>Faculty of Science</h1>

      <div id="navbarLinksContainer">
        {variant === 'login' && (
          <>
            <NavLink id="signInNavBar" to="/login">
              Sign in
            </NavLink>
            <NavLink id="createAccountNavBar" to="/register">
              Sign up
            </NavLink>
          </>
        )}

        {variant === 'register' && (
          <>
            <NavLink id="signInNavBar" to="/login">
              Sign in
            </NavLink>
            <NavLink id="createAccountNavBar" to="/register">
              Sign up
            </NavLink>
          </>
        )}

        {variant === 'authenticated' && (
          <>
            <NavLink id="profileNavBar" to="/profile">
              Profile
            </NavLink>
            <NavLink id="coursesNavBar" to="/courses">
              Courses
            </NavLink>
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
