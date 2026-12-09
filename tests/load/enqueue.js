// k6 load test for the synchronous enqueue path (should stay fast regardless of settlement speed).
// Run: k6 run -e ORCHESTRATOR_URL=http://localhost:3002 tests/load/enqueue.js
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 20 },
    { duration: '1m', target: 50 },
    { duration: '30s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<300'], // adjust after the first measurements
  },
};

const BASE = __ENV.ORCHESTRATOR_URL || 'http://localhost:3002';

export default function () {
  const key = `plan-${__VU}-${__ITER}`;
  const res = http.post(`${BASE}/disbursements`,
    JSON.stringify({ planId: key, beneficiaryId: `b-${__VU}`, amount: 10 }),
    { headers: { 'Content-Type': 'application/json', 'Idempotency-Key': key } });
  check(res, { 'accepted (202)': (r) => r.status === 202 });
}
