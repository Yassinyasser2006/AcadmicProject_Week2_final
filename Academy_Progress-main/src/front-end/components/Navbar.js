import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import './Navbar.css';

function Navbar({ variant = 'home', onSignOut }) {
    const [visible, setVisible] = useState(true);
    const location = useLocation();
    const isHome = location.pathname.toLowerCase() === '/home';

  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 10) {
        setVisible(true);
      } else if (currentScrollY > lastScrollY + 5) {
        setVisible(false);
      } else if (currentScrollY < lastScrollY - 5) {
        setVisible(true);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return (
    <nav className={isHome || visible ? 'navbar visible' : 'navbar hidden'}>
      <h1>Faculty of Science</h1>

      <div id="navbarLinksContainer">
        {variant === 'login' && (
          <>
            <NavLink id="signInNavBar" to="/login">
              Sign in
            </NavLink>
            <NavLink id="createAccountNavBar" to="/register">
              Create Account
            </NavLink>
          </>
        )}

        {variant === 'register' && (
          <>
            <NavLink id="signInNavBar" to="/login">
              Sign in
            </NavLink>
            <NavLink id="createAccountNavBar" to="/register">
              Create Account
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
