const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const REQUEST_TIMEOUT_MS = 12000;

async function request(path, options = {}) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {}),
      },
      signal: controller.signal,
      ...options,
    });
  } catch (requestError) {
    if (requestError?.name === 'AbortError') {
      throw new Error('La API tardo demasiado en responder.');
    }
    throw new Error('No fue posible conectar con el servidor.');
  } finally {
    clearTimeout(timeoutId);
  }

  let data = null;
  const rawText = await response.text();
  if (rawText) {
    try {
      data = JSON.parse(rawText);
    } catch {
      data = null;
    }
  }

  if (!response.ok) {
    throw new Error(data?.error || `Error HTTP ${response.status}.`);
  }

  if (data === null) {
    throw new Error('La API devolvio una respuesta invalida.');
  }

  return data;
}

export function loginRequest(credentials) {
  return request('/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
}

export function registerRequest(payload) {
  return request('/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function getPostsRequest() {
  return request('/posts');
}

export function getSecurityLogsRequest() {
  const token = localStorage.getItem('project_token');
  return request('/logs', {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export function getPokemonCardRequest() {
  return request('/pokemon/card');
}

export function getPokemonCardWithForcedFailureRequest() {
  return request('/pokemon/card?fail=1');
}

export function getHealthRequest() {
  return request('/health');
}
