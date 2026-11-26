import assert from 'node:assert/strict';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import sharp from 'sharp';
import { getPrisma, connectPostgres, disconnectPostgres } from '../../backend/config/prisma.js';
import env, { isDatabaseConfigured, isStorageConfigured } from '../../backend/config/env.js';

const BASE_URL = process.env.E2E_BASE_URL || 'http://localhost:3000';

if (!isDatabaseConfigured() || !env.jwtSecret) {
  console.error(
    'BLOCKED: DATABASE_URL and JWT_SECRET are required to run live PostgreSQL and authentication integration tests.'
  );
  process.exit(2);
}

const results = [];
function record(name, httpStatus, expected, actual, pass) {
  results.push({ name, httpStatus, expected, actual, status: pass ? 'PASS' : 'FAIL' });
  if (!pass) {
    throw new Error(`Test failed [${name}]: expected ${expected}, got ${actual}`);
  }
}

async function run() {
  await connectPostgres();
  const prisma = getPrisma();

  const suffix = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  const emailA = `caregiver.a.${suffix}@example.com`;
  const emailB = `caregiver.b.${suffix}@example.com`;
  const passwordA = '  PassWord123!  ';
  const passwordB = 'SecondPass123!';

  // 1. Register caregiver A
  const regA = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ name: 'Caregiver Alpha', email: emailA, password: passwordA }),
  });
  const regABody = await regA.json();
  record('Register caregiver', regA.status, '201', `${regA.status}`, regA.status === 201 && regABody.success);
  const cookieA = regA.headers.get('set-cookie')?.split(';')[0] || '';
  const caregiverAId = regABody.data.caregiver.id;

  // Verify DB stores bcrypt hash, never plaintext
  const dbCaregiverA = await prisma.caregiver.findUnique({ where: { id: caregiverAId } });
  assert.ok(dbCaregiverA && dbCaregiverA.passwordHash !== passwordA);
  assert.equal(await bcrypt.compare(passwordA, dbCaregiverA.passwordHash), true);

  // 2. Register duplicate email
  const dup = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ name: 'Dup', email: emailA, password: 'ValidPassword123' }),
  });
  record('Register duplicate email', dup.status, '409', `${dup.status}`, dup.status === 409);

  // 3. Register invalid email
  const badEmail = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ name: 'Bad Email', email: 'not-an-email', password: 'ValidPassword123' }),
  });
  record('Register invalid email', badEmail.status, '400', `${badEmail.status}`, badEmail.status === 400);

  // 4. Register weak password
  const weakPwd = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ name: 'Weak Pass', email: `weak.${suffix}@example.com`, password: 'weak' }),
  });
  record('Register weak password', weakPwd.status, '400', `${weakPwd.status}`, weakPwd.status === 400);

  // 5. Login with leading/trailing spaces fidelity
  const loginOk = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ email: emailA, password: passwordA }),
  });
  record(
    'Login with leading/trailing password spaces',
    loginOk.status,
    '200',
    `${loginOk.status}`,
    loginOk.status === 200
  );

  // 6. Login with wrong password
  const loginBad = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ email: emailA, password: 'PassWord123!' }),
  });
  record('Login with wrong password', loginBad.status, '401', `${loginBad.status}`, loginBad.status === 401);

  // 7. Protected endpoint without cookie
  const noAuth = await fetch(`${BASE_URL}/api/auth/me`);
  record('Access protected endpoint without cookie', noAuth.status, '401', `${noAuth.status}`, noAuth.status === 401);

  // 8. Malformed JWT
  const malformed = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Authorization: 'Bearer invalid.jwt.value' },
  });
  record('Access with malformed JWT', malformed.status, '401', `${malformed.status}`, malformed.status === 401);

  // 9. Expired JWT
  const expiredToken = jwt.sign({ sub: caregiverAId, role: 'caregiver' }, env.jwtSecret, { expiresIn: -10 });
  const expired = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${expiredToken}` },
  });
  record('Access with expired JWT', expired.status, '401', `${expired.status}`, expired.status === 401);

  // 10. Invalid role JWT
  const badRoleToken = jwt.sign({ sub: caregiverAId, role: 'admin' }, env.jwtSecret, { expiresIn: '1h' });
  const badRole = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${badRoleToken}` },
  });
  record('Access with invalid role', badRole.status, '401', `${badRole.status}`, badRole.status === 401);

  // 11. Forged user ID
  const forgedToken = jwt.sign({ sub: '00000000-0000-4000-8000-000000000000', role: 'caregiver' }, env.jwtSecret, { expiresIn: '1h' });
  const forged = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Authorization: `Bearer ${forgedToken}` },
  });
  record('Access with forged user ID', forged.status, '401', `${forged.status}`, forged.status === 401);

  // 12. Refresh session
  const meOk = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { Cookie: cookieA },
  });
  record('Refresh session (/api/auth/me)', meOk.status, '200', `${meOk.status}`, meOk.status === 200);

  // 13. Register Caregiver B & test Patient/Family/Isolation
  const regB = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ name: 'Caregiver Beta', email: emailB, password: passwordB }),
  });
  const regBBody = await regB.json();
  const cookieB = regB.headers.get('set-cookie')?.split(';')[0] || '';
  const caregiverBId = regBBody.data.caregiver.id;

  const createPatientB = await fetch(`${BASE_URL}/api/patients`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookieB, 'X-Requested-With': 'XMLHttpRequest' },
    body: JSON.stringify({ name: 'Patient Beta', dateOfBirth: '1945-01-15' }),
  });
  const patientB = (await createPatientB.json()).data.patient;

  const crossPatient = await fetch(`${BASE_URL}/api/patients/${patientB.id}`, {
    headers: { Cookie: cookieA },
  });
  record(
    "Caregiver A accesses Caregiver B's patient",
    crossPatient.status,
    '404',
    `${crossPatient.status}`,
    crossPatient.status === 404
  );

  // 14. Logout & post-logout check
  const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, {
    method: 'POST',
    headers: { Cookie: cookieA, 'X-Requested-With': 'XMLHttpRequest' },
  });
  record('Logout', logoutRes.status, '200', `${logoutRes.status}`, logoutRes.status === 200);

  if (isStorageConfigured()) {
    const validJpeg = await sharp({
      create: { width: 120, height: 80, channels: 3, background: { r: 20, g: 110, b: 95 } },
    })
      .jpeg()
      .withMetadata({ exif: { IFD0: { Copyright: 'SENSITIVE_GPS_TAG' } } })
      .toBuffer();

    const fd = new FormData();
    fd.append('patientId', patientB.id);
    fd.append('title', 'Live S3 Garden Photo');
    fd.append('memoryDate', '2024-06-01');
    fd.append('photo', new Blob([validJpeg], { type: 'image/jpeg' }), 'garden.jpg');

    const uploadRes = await fetch(`${BASE_URL}/api/memories`, {
      method: 'POST',
      headers: { Cookie: cookieB, 'X-Requested-With': 'XMLHttpRequest' },
      body: fd,
    });
    const uploaded = await uploadRes.json();
    record('S3 memory photo upload', uploadRes.status, '201', `${uploadRes.status}`, uploadRes.status === 201);
    const memoryId = uploaded.data.memory.id;

    const photoFetch = await fetch(`${BASE_URL}/api/memories/${memoryId}/photo`, {
      headers: { Cookie: cookieB },
    });
    record('S3 authenticated photo retrieval', photoFetch.status, '200', `${photoFetch.status}`, photoFetch.status === 200);

    const crossPhoto = await fetch(`${BASE_URL}/api/memories/${memoryId}/photo`, {
      headers: { Cookie: cookieA },
    });
    record('Caregiver A unauthorized photo retrieval', crossPhoto.status, '404', `${crossPhoto.status}`, crossPhoto.status === 404);

    const delMem = await fetch(`${BASE_URL}/api/memories/${memoryId}`, {
      method: 'DELETE',
      headers: { Cookie: cookieB, 'X-Requested-With': 'XMLHttpRequest' },
    });
    record('S3 memory deletion', delMem.status, '200', `${delMem.status}`, delMem.status === 200);
  }

  // Cleanup test records
  await prisma.memory.deleteMany({ where: { caregiverId: { in: [caregiverAId, caregiverBId] } } });
  await prisma.patient.deleteMany({ where: { caregiverId: { in: [caregiverAId, caregiverBId] } } });
  await prisma.caregiver.deleteMany({ where: { id: { in: [caregiverAId, caregiverBId] } } });

  console.log(JSON.stringify(results, null, 2));
}

run()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPostgres();
  });
