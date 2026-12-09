import { useState, useEffect } from 'react';

function AdvisingSessionReview({ studentId }) {
  const [review, setReview] = useState('');
  const [reviews, setReviews] = useState([]);
  const [message, setMessage] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  // is removed
  // useEffect(() => {
  //   fetch(`https://acadmic-project-week2-final.vercel.app/api/users/${studentId}`)
  //     .then((res) => res.json())
  //     .then((data) => setReviews((data.studentReviews || []).slice(0, 1)))
  //     .catch(() => setReviews([]));
  // }, [studentId]);

// is added
useEffect(() => {
  const fetchReviews = async () => {
    try {
      const response = await fetch(
        `https://acadmic-project-week2-final.vercel.app/api/reviews/${studentId}`
      );
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Could not load reviews.");
      }
      setReviews(data.reviews || []);
    } catch (error) {
      setMessage(error.message);
    }
  };

  fetchReviews();
}, [studentId]);


  async function handleSubmit() {
    setMessage('');
    setIsSuccess(false);
    if (!review.trim()) {
      setMessage('Please write a review.');
      return;
    }
    try {
      setLoading(true);
      const response = await fetch('https://acadmic-project-week2-final.vercel.app/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          studentId,
          review,
        }),
      });
      const data = await response.json();
      if (response.status === 409 && data.reviews) {
        setReviews(data.reviews.slice(0, 1));
      }
      if (!response.ok)
        throw new Error(data.message || 'Failed to submit review.');
      setIsSuccess(true);
      setMessage('✅ Review submitted successfully!');
      setReview('');
      setReviews((data.reviews || []).slice(0, 1));
    } catch (error) {
      setIsSuccess(false);
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="advising-session-review">
      <h2>Advising Session Review</h2>
      {reviews.length === 0 && (
        <>
          <h4>Write your review for the advising session:</h4>
          <textarea
            className="advising-review"
            placeholder="Write your review here..."
            rows="5"
            cols="50"
            value={review}
            onChange={(e) => setReview(e.target.value)}
          ></textarea>
          <button
            className="submit-button"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Review'}
          </button>
        </>
      )}
      {message && (
        <p className={isSuccess ? 'success-message' : 'error-message'}>
          {message}
        </p>
      )}

      {reviews.length > 0 && (
        <div className="review-history">
          <h4>Your submitted review:</h4>
          <ul>
            {reviews.map((item, index) => (
              <li key={item._id || index}>
                <p>{item.review}</p>
                <small>{new Date(item.date).toLocaleDateString()}</small>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
export default AdvisingSessionReview;
