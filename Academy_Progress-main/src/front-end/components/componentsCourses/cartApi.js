const API_BASE_URL = 'https://acadmic-project-week2-final.vercel.app';

async function parseJsonResponse(response, fallbackMessage) {
  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage);
  }

  return data;
}

/**
 * Fetches a user document (including cart, selectedCourses, and courses) from MongoDB.
 */
export async function fetchUserById(userId) {
  const response = await fetch(`${API_BASE_URL}/api/users/${userId}`);
  return parseJsonResponse(response, 'Could not load user data.');
}

/**
 * Persists a course code to the user's cart in MongoDB.
 */
export async function addCourseToCart(userId, courseCode) {
  const response = await fetch(`${API_BASE_URL}/api/users/${userId}/cart`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ courseCode }),
  });

  const data = await parseJsonResponse(response, 'Could not add course to cart.');
  return data.cart || [];
}

/**
 * Removes a course code from the user's cart in MongoDB.
 */
export async function removeCourseFromCart(userId, courseCode) {
  const response = await fetch(
    `${API_BASE_URL}/api/users/${userId}/cart/${encodeURIComponent(courseCode)}`,
    { method: 'DELETE' }
  );

  const data = await parseJsonResponse(
    response,
    'Could not remove course from cart.'
  );
  return data.cart || [];
}
