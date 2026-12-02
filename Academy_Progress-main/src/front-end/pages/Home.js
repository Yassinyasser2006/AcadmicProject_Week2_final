import Navbar from '../components/componentsHome/Navbar';
import { Link } from 'react-router-dom';
import { useEffect } from 'react';
import './Home.css';
export default function Home() {
  useEffect(() => {
    document.title = 'Home - Faculty of Science';
  }, []);
  const savedUser = JSON.parse(localStorage.getItem('currentUser') || 'null');

  return (
    <>
      <Navbar></Navbar>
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
