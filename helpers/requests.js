import http from 'k6/http';

const jsonHeaders = { 'Content-Type': 'application/json' };

export function registerUser(baseUrl, user) {
  return http.post(`${baseUrl}/auth/register`, JSON.stringify(user), {
    headers: jsonHeaders,
    tags: { endpoint: 'register' },
  });
}

export function login(baseUrl, user) {
  return http.post(`${baseUrl}/auth/login`, JSON.stringify({
    email: user.email,
    password: user.password,
  }), {
    headers: jsonHeaders,
    tags: { endpoint: 'login' },
  });
}

export function getProfile(baseUrl, token) {
  return http.get(`${baseUrl}/auth/me`, {
    headers: { Authorization: `Bearer ${token}` },
    tags: { endpoint: 'profile' },
  });
}

export function getProducts(baseUrl, path) {
  return http.get(`${baseUrl}${path}`, { tags: { endpoint: 'products' } });
}

export function searchProducts(baseUrl, path) {
  return http.get(`${baseUrl}${path}`, { tags: { endpoint: 'search_products' } });
}
