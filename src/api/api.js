import axios from 'axios';

const API = axios.create({
  baseURL: 'https://localhost:7179/api',
  withCredentials: true
});

API.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Auth
export const login = (data) => API.post('/auth/login', data);
export const register = (data) => API.post('/auth/register', data);

// Posts
export const getPosts = (params) => API.get('/posts', { params });
export const getPost = (id) => API.get('/posts/' + id);
export const createPost = (data) => API.post('/posts', data);
export const updatePost = (id, data) => API.put('/posts/' + id, data);
export const deletePost = (id) => API.delete('/posts/' + id);

// Like
export const toggleLike = (postId) => API.post('/posts/' + postId + '/like');
export const checkLike = (postId) => API.get('/posts/' + postId + '/isliked');

// Comments
export const getComments = (postId) => API.get('/comments?postId=' + postId);
export const addComment = (data) => API.post('/comments', data);
export const deleteComment = (id) => API.delete('/comments/' + id);

// Admin
export const getAdminStats = () => API.get('/admin/stats');
export const getUsers = () => API.get('/admin/users');
export const updateUserRole = (id, role) => API.put('/admin/users/' + id + '/role', { role });
export const adminDeletePost = (id) => API.delete('/admin/posts/' + id);
export const adminDeleteComment = (id) => API.delete('/admin/comments/' + id);

export default API;