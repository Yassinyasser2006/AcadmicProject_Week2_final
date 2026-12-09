import { render, screen } from '@testing-library/react';
import ThisStudentTable from './ThisStudentTable';

const originalFetch = global.fetch;

afterEach(() => {
  global.fetch = originalFetch;
});

test('displays the selected student review loaded from the API', async () => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: async () => ({
      reviews: [
        {
          _id: 'review-1',
          review: 'Advising session is useful',
          date: '2026-11-30T00:00:00.000Z',
        },
      ],
    }),
  });

  render(
    <ThisStudentTable
      student={{ _id: 'student-1', courses: [], selectedCourses: [] }}
    />
  );

  expect(
    await screen.findByText('Advising session is useful')
  ).toBeInTheDocument();
  expect(global.fetch).toHaveBeenCalledWith(
    'https://acadmic-project-week2-final.vercel.app/api/reviews/student-1'
  );
});
