import Navbar from '../components/Navbar';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import './Home.css';

export default function Home() {
  const navigate = useNavigate();
  const [savedUser, setSavedUser] = useState(() =>
    JSON.parse(localStorage.getItem('currentUser') || 'null')
  );

  useEffect(() => {
    document.title = 'Home - Faculty of Science';
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('currentUser');
    setSavedUser(null);
    navigate('/Home');
  };

  return (
    <>
      <Navbar
        variant={savedUser ? 'home' : 'home-normal'}
        onSignOut={handleSignOut}
      />

      <div id="main">
        <h1 id="welcomeToHeader">Welcome to</h1>
        <h1 id="facultyHeader">Faculty</h1>
        <h1 id="ofHeader">of</h1>
        <h1 id="scienceHeader">Science</h1>

        <div id="linksContainer">
          {savedUser ? (
            <>
              <Link to="/profile">
                <div className="card" id="card1">
                  <h1>My Profile</h1>
                </div>
              </Link>
              <Link to="/courses">
                <div className="card" id="card2">
                  <h1>Browse Courses</h1>
                </div>
              </Link>
            </>
          ) : (
            <>
              <Link to="/login">
                <div className="card" id="card1">
                  <h1>Sign In</h1>
                </div>
              </Link>
              <Link to="/register">
                <div className="card" id="card2">
                  <h1>Create Account</h1>
                </div>
              </Link>
            </>
          )}
        </div>
      </div>
    </>
  );
}
