import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api/students';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getStudents = () => api.get('/');
export const getStudentById = (id) => api.get(`/${id}`);
export const createStudent = (student) => api.post('/', student);
export const updateStudent = (id, student) => api.put(`/${id}`, student);
export const deleteStudent = (id) => api.delete(`/${id}`);

export default api;
