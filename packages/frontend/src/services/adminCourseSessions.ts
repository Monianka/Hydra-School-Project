import api from './api';

export type AdminCourseSession = {
  id: string;
  courseId: string;
  courseSlug: string;
  startsAt: string;
  location: string;
  capacity: number;
  bookedPlaces: number;
  availablePlaces: number;
};

export async function getAdminCourseSessions(
  courseSlug: string,
): Promise<AdminCourseSession[]> {
  const response = await api.get<{ sessions: AdminCourseSession[] }>(
    '/api/admin/course-sessions',
    {
      params: { courseSlug },
    },
  );

  return response.data.sessions;
}
