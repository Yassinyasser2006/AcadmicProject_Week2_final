import { Link } from 'react-router-dom';
import { getAverageRating } from './courseHelpers';

function CourseList({ courses }) {
  if (courses.length === 0) {
    return <p className="courses-message">No matching courses found.</p>;
  }

  return (
    <div className="course-list">
      {courses.map((course) => {
        const average = getAverageRating(course.reviews);

        return (
          <article className="course-card" key={course._id}>
            <h3>{course.code}</h3>
            <p className="course-name">{course.name}</p>
            <p className="course-meta">
              {average ? `Rating: ${average} / 5` : 'No ratings yet'}
            </p>

            <Link to={`/courses/${course._id}`} className="view-link">
              View Details
            </Link>
          </article>
        );
      })}
    </div>
  );
}

export default CourseList;
