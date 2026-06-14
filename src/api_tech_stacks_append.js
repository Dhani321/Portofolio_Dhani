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
