export function getAverageRating(reviews = []) {
  if (reviews.length === 0) return null;

  let total = 0;
  for (let i = 0; i < reviews.length; i++) {
    total += reviews[i].rating;
  }

  return (total / reviews.length).toFixed(1);
}

export function getStars(rating) {
  return '★'.repeat(rating) + '☆'.repeat(5 - rating);
}
