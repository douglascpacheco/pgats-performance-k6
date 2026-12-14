import { check, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';
import { SharedArray } from 'k6/data';
import {
  getProfile,
  getProducts,
  login,
  registerUser,
  searchProducts,
} from '../helpers/requests.js';

const baseUrl = (__ENV.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');
const consultas = new SharedArray('consultas', () =>
  JSON.parse(open('../fixtures/consultas.json')),
);
const endpointDuration = new Trend('endpoint_duration', true);
const applicationErrors = new Rate('endpoint_application_errors');
const endpointRequests = new Counter('endpoint_requests');

const smoke = __ENV.SMOKE === '1';

export const options = {
  scenarios: {
    carga_fechada: {
      executor: 'ramping-vus',
      startVUs: 0,
      stages: smoke
        ? [
            { duration: '5s', target: 2 },
            { duration: '10s', target: 2 },
            { duration: '5s', target: 0 },
          ]
        : [
            { duration: '15s', target: 40 },
            { duration: '15s', target: 150 },
            { duration: '30s', target: 150 },
            { duration: '10s', target: 0 },
          ],
      gracefulRampDown: '5s',
    },
  },
  thresholds: {
    'endpoint_duration{endpoint:products}': ['avg<=400'],
    'endpoint_duration{endpoint:search_products}': ['avg<=400'],
    'endpoint_application_errors{endpoint:products}': ['rate<=0.01'],
    'endpoint_application_errors{endpoint:search_products}': ['rate<=0.01'],
    'endpoint_requests{endpoint:products}': ['count>0'],
    'endpoint_requests{endpoint:search_products}': ['count>0'],
    'http_req_failed{endpoint:products}': ['rate<=0.01'],
    'http_req_failed{endpoint:search_products}': ['rate<=0.01'],
  },
};

export function setup() {
  const stamp = Date.now();
  const user = {
    name: `Usuario Performance ${stamp}`,
    email: `performance-${stamp}-${Math.floor(Math.random() * 1000000000)}@ecommerce.local`,
    password: `senha-performance-${stamp}`,
  };

  const registration = registerUser(baseUrl, user);
  check(registration, { 'cadastro de preparação criado': (res) => res.status === 201 });

  const authentication = login(baseUrl, user);
  check(authentication, {
    'login de preparação retornou token': (res) => res.status === 200 && !!res.json('token'),
  });

  return { token: authentication.json('token') };
}

export default function (data) {
  const profile = getProfile(baseUrl, data.token);
  check(profile, { 'perfil autenticado disponível': (res) => res.status === 200 });

  const consulta = consultas[Math.floor(Math.random() * consultas.length)];
  const response = consulta.endpoint === 'products'
    ? getProducts(baseUrl, consulta.path)
    : searchProducts(baseUrl, consulta.path);

  endpointDuration.add(response.timings.duration, { endpoint: consulta.endpoint });
  applicationErrors.add(response.status >= 500, { endpoint: consulta.endpoint });
  endpointRequests.add(1, { endpoint: consulta.endpoint });
  check(response, {
    [`${consulta.endpoint} respondeu com sucesso`]: (res) =>
      res.status === 200 && Array.isArray(res.json('items')),
  });

  // Pausa curta entre ciclos para representar think time no modelo fechado.
  sleep(0.2);
}
