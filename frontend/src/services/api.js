const defaultApiUrl = import.meta.env.DEV
  ? "http://localhost:5000/api"
  : "/api";

const rawBaseUrl = (import.meta.env.VITE_API_URL || defaultApiUrl)
  .trim()
  .replace(/\/+$/, "");

const API_BASE_URL = rawBaseUrl.endsWith("/api")
  ? rawBaseUrl
  : `${rawBaseUrl}/api`;

async function request(path, options = {}) {
  const token = localStorage.getItem("token");

  let res;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
  } catch (err) {
    console.error("API request error:", `${API_BASE_URL}${path}`, err);
    throw new Error(`GAGAL [${API_BASE_URL}${path}]: ${err.message}`);
  }

  let json;
  try {
    json = await res.json();
  } catch {
    throw new Error(
      "Server tidak mengirim data yang benar. Cek alamat API dan backend.",
    );
  }

  if (!json.success) {
    throw new Error(json.message);
  }
  return json.data;
}

// ===== AUTH =====
export function registerUser(body) {
  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function loginUser(body) {
  return request("/auth/login", { method: "POST", body: JSON.stringify(body) });
}

export function getMe() {
  return request("/auth/me");
}

export function saveSession({ token, user }) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function getUser() {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
}

export function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

// ===== SOAL =====
export function getQuestions(grade, level) {
  return request(`/questions?grade=${grade}&level=${level}`);
}

export function checkAnswer(questionId, cardSequence, usedHint) {
  return request(`/questions/${questionId}/check`, {
    method: "POST",
    body: JSON.stringify({ card_sequence: cardSequence, used_hint: usedHint }),
  });
}

// ===== PROGRES (dipakai nanti di Dashboard) =====
export function getProgress() {
  return request("/progress");
}

export function getHistory() {
  return request("/history");
}

// ===== ADMIN =====
export function adminGetQuestions(grade, level) {
  const params = new URLSearchParams();
  if (grade) params.set("grade", grade);
  if (level) params.set("level", level);
  return request(`/admin/questions?${params.toString()}`);
}

export function adminCreateQuestion(body) {
  return request("/admin/questions", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

export function adminDeleteQuestion(id) {
  return request(`/admin/questions/${id}`, { method: "DELETE" });
}

export function adminUpdateQuestion(id, body) {
  return request(`/admin/questions/${id}`, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}