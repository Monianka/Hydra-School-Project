import api from './api';

export type AdminCourse ={
    id: string;
    slug: string;
    price: {
            amount: number,
            currency: string;
            formatted: string;
        };
    translations: {
        en: {
            name: string;
            duration: string;
        };
        pl:{
            name: string;
            duration: string;
        }
    };

}

export async function getAdminCourses(): Promise<AdminCourse[]> {
    const response = await api.get<{courses: AdminCourse[]}>('api/admin/courses');
    return response.data.courses;
}