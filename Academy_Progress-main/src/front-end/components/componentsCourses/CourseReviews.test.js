import { render, screen } from '@testing-library/react';
import CourseReviews from './CourseReviews';

test('displays course reviews using the standalone course review fields', () => {
  render(
    <CourseReviews
      course={{
        _id: 'course-1',
        reviews: [
          {
            _id: 'review-1',
            studentName: 'Alex Student',
            universityId: 'U100',
            courseReview: 'Clear lectures and useful examples.',
            rating: 5,
            date: '2026-12-01T00:00:00.000Z',
          },
        ],
      }}
      user={{ _id: 'student-1', universityId: 'U100', role: 'Student' }}
      onCourseUpdated={jest.fn()}
    />
  );

  expect(screen.getByText('Edit your review')).toBeInTheDocument();
  expect(screen.getByText('Alex Student')).toBeInTheDocument();
  expect(
    screen.getByText('Clear lectures and useful examples.', { selector: 'p' })
  ).toBeInTheDocument();
});
