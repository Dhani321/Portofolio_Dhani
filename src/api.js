const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

// ─── Token Management ───────────────────────────────────────────────

export function getToken() {
  return localStorage.getItem('auth_token');
}

export function setToken(token) {
  localStorage.setItem('auth_token', token);
}

export function removeToken() {
  localStorage.removeItem('auth_token');
}

function authHeaders() {
  const token = getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ─── Auth ────────────────────────────────────────────────────────────

export async function login(email, password) {
  const res = await fetch(`${API_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Login failed');
  setToken(data.token);
  return data;
}

export async function getMe() {
  const res = await fetch(`${API_URL}/api/auth/me`, {
    headers: authHeaders(),
  });
  if (!res.ok) return null;
  const data = await res.json();
  return data.user;
}

export function logout() {
  removeToken();
}

// ─── Projects ────────────────────────────────────────────────────────

export async function getProjects() {
  const res = await fetch(`${API_URL}/api/projects`);
  if (!res.ok) throw new Error('Failed to fetch projects');
  return res.json();
}

export async function createProject(formData) {
  const res = await fetch(`${API_URL}/api/projects`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData, // FormData (multipart)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create project');
  return data;
}

export async function updateProject(id, formData) {
  const res = await fetch(`${API_URL}/api/projects/${id}`, {
    method: 'PUT',
    headers: authHeaders(),
    body: formData, // FormData (multipart)
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update project');
  return data;
}

export async function deleteProject(id) {
  const res = await fetch(`${API_URL}/api/projects/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete project');
  return data;
}

// ─── Certificates ────────────────────────────────────────────────────

export async function getCertificates() {
  const res = await fetch(`${API_URL}/api/certificates`);
  if (!res.ok) throw new Error('Failed to fetch certificates');
  return res.json();
}

export async function uploadCertificate(file) {
  const formData = new FormData();
  formData.append('image', file);

  const res = await fetch(`${API_URL}/api/certificates`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to upload certificate');
  return data;
}

export async function deleteCertificate(id) {
  const res = await fetch(`${API_URL}/api/certificates/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete certificate');
  return data;
}

// ─── Comments ────────────────────────────────────────────────────────

export async function getComments() {
  const res = await fetch(`${API_URL}/api/comments`);
  if (!res.ok) throw new Error('Failed to fetch comments');
  return res.json();
}

export async function getAllComments() {
  const res = await fetch(`${API_URL}/api/comments/all`);
  if (!res.ok) throw new Error('Failed to fetch comments');
  return res.json();
}

export async function getPinnedComment() {
  const res = await fetch(`${API_URL}/api/comments/pinned`);
  if (!res.ok) throw new Error('Failed to fetch pinned comment');
  return res.json();
}

export async function addComment({ content, user_name, imageFile }) {
  const formData = new FormData();
  formData.append('content', content);
  formData.append('user_name', user_name);
  if (imageFile) {
    formData.append('profile_image', imageFile);
  }

  const res = await fetch(`${API_URL}/api/comments`, {
    method: 'POST',
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to post comment');
  return data;
}

export async function pinComment(id, is_pinned) {
  const res = await fetch(`${API_URL}/api/comments/${id}/pin`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeaders() },
    body: JSON.stringify({ is_pinned }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to pin comment');
  return data;
}

export async function deleteComment(id) {
  const res = await fetch(`${API_URL}/api/comments/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete comment');
  return data;
}

// ─── Helper: Build full image URL ────────────────────────────────────

export function getImageUrl(imgPath) {
  if (!imgPath) return '';
  // If already a full URL (from old Supabase data or external), return as-is
  if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) return imgPath;
  // Prepend API URL for local uploads
  return `${API_URL}${imgPath}`;
}

// ─── Profile ────────────────────────────────────────────────────────

export async function getProfile() {
  const res = await fetch(`${API_URL}/api/profile`);
  if (!res.ok) throw new Error('Failed to fetch profile');
  return res.json();
}

export async function updateProfile(formData) {
  const res = await fetch(`${API_URL}/api/profile`, {
    method: 'PUT',
    headers: authHeaders(),
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to update profile');
  return data;
}

// ─── Tech Stacks ──────────────────────────────────────────────────────

export async function getTechStacks() {
  const res = await fetch(`${API_URL}/api/tech_stacks`);
  if (!res.ok) throw new Error('Failed to fetch tech stacks');
  return res.json();
}

export async function createTechStack(formData) {
  const res = await fetch(`${API_URL}/api/tech_stacks`, {
    method: 'POST',
    headers: authHeaders(),
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to create tech stack');
  return data;
}

export async function deleteTechStack(id) {
  const res = await fetch(`${API_URL}/api/tech_stacks/${id}`, {
    method: 'DELETE',
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to delete tech stack');
  return data;
}

// ─── Views (Visitor Stats) ──────────────────────────────────────────

export async function getViews() {
  const res = await fetch(`${API_URL}/api/views`, {
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to fetch views');
  return data;
}

export async function incrementViews() {
  const res = await fetch(`${API_URL}/api/views`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to increment views');
  return data;
}
