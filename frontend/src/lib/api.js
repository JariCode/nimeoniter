// Authenticated calls to the backend. The Clerk session token is passed as a
// Bearer header on every request (frontend and backend are different origins).

const API_URL = import.meta.env.VITE_API_URL;

async function request(path, token, options = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...(options.headers || {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || 'Request failed');
  }
  return res.json();
}

// Public game rules (task catalog, build stages) — no auth needed
export async function fetchConfig() {
  const res = await fetch(`${API_URL}/api/config`);
  if (!res.ok) throw new Error('Failed to load config');
  return res.json();
}

// The user's current game state
export function fetchState(token) {
  return request('/api/state', token);
}

// Add a task to a day (server assigns rewards from the catalog)
export function addTaskApi(token, key, date) {
  return request('/api/state/tasks', token, {
    method: 'POST',
    body: JSON.stringify({ key, date }),
  });
}

// Complete a task (server grants XP + resources)
export function completeTaskApi(token, id, date) {
  return request(`/api/state/tasks/${id}/complete`, token, {
    method: 'POST',
    body: JSON.stringify({ date }),
  });
}

// Undo a completed task (server revokes XP + resources)
export function uncompleteTaskApi(token, id) {
  return request(`/api/state/tasks/${id}/uncomplete`, token, { method: 'POST' });
}

// Remove a task
export function removeTaskApi(token, id) {
  return request(`/api/state/tasks/${id}`, token, { method: 'DELETE' });
}

// Build the next stage (server checks level + resources)
export function buildApi(token) {
  return request('/api/state/build', token, { method: 'POST' });
}

// Mark a story intro as watched (played to the end or skipped). The backend
// accepts only known intro ids and returns the updated state.
export function markIntroSeenApi(token, introId) {
  return request(`/api/state/intros/${encodeURIComponent(introId)}/seen`, token, { method: 'POST' });
}

// Start a new cycle: the whole game starts over from the camp (only once
// every building stands — the backend checks that itself; it takes no body)
// and returns the reset state with cycle raised by one.
export function newCycleApi(token) {
  return request('/api/state/new-cycle', token, { method: 'POST' });
}

// Ask the AI assistant. mode: 'greeting' | 'advice' | 'question' | 'daily_challenge'.
// `holiday` is the currently active holiday id (or null), so the backend can
// fold a holiday touch into its reply without the frontend ever writing game state.
// `today` (YYYY-MM-DD) is the real current date, so the backend can pull in
// today's tasks for advice — always "today", never the day the player has
// navigated to, since the assistant advises on the present moment.
// `timeOfDay` ('dawn' | 'day' | 'dusk' | 'night', from data/timeOfDay.js) is
// the player's real clock time, so greetings match the actual time instead of
// the model guessing.
export function askAssistantApi(token, mode, question, holiday, today, timeOfDay) {
  return request('/api/assistant', token, {
    method: 'POST',
    body: JSON.stringify({ mode, question, holiday, today, timeOfDay }),
  });
}

// Fetch the saved AI conversation (does not hit OpenAI, no rate-limit cost)
export function fetchAssistantHistory(token) {
  return request('/api/assistant/history', token);
}