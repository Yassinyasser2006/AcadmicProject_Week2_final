import { useState } from 'react';
import { getAverageRating, getStars } from './courseHelpers';

function CourseReviews({ course, user, onCourseUpdated }) {
  const myReview = course.reviews.find(
    (item) => item.universityId === user.universityId
  );

  const [rating, setRating] = useState(myReview ? myReview.rating : 5);
  const [comment, setComment] = useState(
    myReview ? myReview.courseReview : ''
  );
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const average = getAverageRating(course.reviews);

  async function handleSubmit() {
    setMessage('');
    setIsSuccess(false);

    try {
      setLoading(true);

      const response = await fetch(
        `https://acadmic-project-week2-final.vercel.app/api/courses/${course._id}/reviews`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userId: user._id,
            rating,
            comment,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to submit review.');
      }

      setIsSuccess(true);
      setMessage('✅ Review saved successfully!');
      onCourseUpdated(data);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="course-reviews">
      <h2>Reviews</h2>

      <p className="course-meta">
        {average
          ? `Average rating: ${average} / 5 (${course.reviews.length} reviews)`
          : 'No reviews yet.'}
      </p>

      {user.role === 'Student' && (
        <div className="review-form">
          <h4>{myReview ? 'Edit your review' : 'Write a review'}</h4>

          <label className="form-label">Rating</label>
          <select
            value={rating}
            onChange={(e) => setRating(Number(e.target.value))}
          >
            <option value={5}>5 - Excellent</option>
            <option value={4}>4 - Good</option>
            <option value={3}>3 - Average</option>
            <option value={2}>2 - Poor</option>
            <option value={1}>1 - Very poor</option>
          </select>

          <label className="form-label">Comment</label>
          <textarea
            rows="3"
            maxLength="500"
            placeholder="Write your comment here..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          ></textarea>

          <button
            type="button"
            className="submit-button"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Review'}
          </button>

          {message && (
            <p className={isSuccess ? 'success-message' : 'error-message'}>
              {message}
            </p>
          )}
        </div>
      )}

      {course.reviews.length > 0 && (
        <ul className="review-list">
          {[...course.reviews].reverse().map((item) => (
            <li key={item._id}>
              <strong>{item.studentName}</strong>
              <span className="stars">{getStars(item.rating)}</span>
              {item.courseReview && <p>{item.courseReview}</p>}
              <small>{new Date(item.date).toLocaleDateString()}</small>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default CourseReviews;
