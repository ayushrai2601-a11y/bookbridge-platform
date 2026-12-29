const assert = require('assert');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { connectDB } = require('../config/db');
const { seedIfEmpty } = require('../config/seed');
const { app } = require('../server');

async function runTests() {
  await connectDB();
  await seedIfEmpty();

  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api`;

  async function req(method, endpoint, body, token) {
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${baseUrl}${endpoint}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await res.json();
    return { status: res.status, data };
  }

  try {
    // 1. Health & Public Stats
    const health = await req('GET', '/health');
    assert.strictEqual(health.status, 200);
    assert.strictEqual(health.data.status, 'ok');

    const pub = await req('GET', '/stats/public');
    assert.strictEqual(pub.status, 200);
    assert(pub.data.stats.totalBooks >= 12, 'Expected at least 12 seeded books');

    // 2. Register + Login + Forgot Password flow
    const uniqueEmail = `testreader.${Date.now()}@bookbridge.org`;
    const reg = await req('POST', '/auth/register', {
      name: 'Test Reader',
      email: uniqueEmail,
      password: 'Password123',
    });
    assert.strictEqual(reg.status, 201);
    assert(reg.data.token, 'Expected JWT token on register');
    const memberToken = reg.data.token;

    const forgot = await req('POST', '/auth/forgot-password', { email: uniqueEmail });
    assert.strictEqual(forgot.status, 200);
    assert(forgot.data.demoResetToken, 'Expected demo reset token');

    const reset = await req('POST', '/auth/reset-password', {
      email: uniqueEmail,
      token: forgot.data.demoResetToken,
      newPassword: 'NewPassword123',
    });
    assert.strictEqual(reset.status, 200);

    const loginNew = await req('POST', '/auth/login', {
      email: uniqueEmail,
      password: 'NewPassword123',
    });
    assert.strictEqual(loginNew.status, 200);

    // 2b. Google OAuth Security Checks (reject unconfigured or forged credentials)
    const gConfig = await req('GET', '/auth/google/config');
    assert.strictEqual(gConfig.status, 200);
    assert.strictEqual(typeof gConfig.data.configured, 'boolean');

    const prevClientId = process.env.GOOGLE_CLIENT_ID;
    process.env.GOOGLE_CLIENT_ID = 'test-client-id.apps.googleusercontent.com';
    const gNoCred = await req('POST', '/auth/google', {});
    assert.strictEqual(gNoCred.status, 400);
    const gForged = await req('POST', '/auth/google', { credential: 'forged.invalid.jwt' });
    assert.strictEqual(gForged.status, 401);
    process.env.GOOGLE_CLIENT_ID = prevClientId || '';

    // 3. Login Admin & Librarian
    const adminLogin = await req('POST', '/auth/login', {
      email: 'admin@bookbridge.org',
      password: 'Admin@123',
    });
    assert.strictEqual(adminLogin.status, 200);
    const adminToken = adminLogin.data.token;

    const libLogin = await req('POST', '/auth/login', {
      email: 'librarian@bookbridge.org',
      password: 'Librarian@123',
    });
    assert.strictEqual(libLogin.status, 200);
    const libToken = libLogin.data.token;

    // 4. Categories & Books CRUD + Review + Special-char search
    const regexSearch = await req('GET', '/books?search=C%2B%2B');
    assert.strictEqual(regexSearch.status, 200);

    const cats = await req('GET', '/categories');
    assert.strictEqual(cats.status, 200);
    const catId = cats.data.categories[0]._id;

    const newBook = await req(
      'POST',
      '/books',
      {
        title: 'Verification Test Handbook',
        author: 'QA Engineer',
        isbn: `978000${Date.now().toString().slice(-7)}`,
        category: catId,
        totalCopies: 2,
        description: 'Automated test book entry.',
      },
      adminToken
    );
    assert.strictEqual(newBook.status, 201);
    const bookId = newBook.data.book._id;

    const reviewRes = await req(
      'POST',
      `/books/${bookId}/reviews`,
      { rating: 5, comment: 'Excellent automated test book!' },
      memberToken
    );
    assert.strictEqual(reviewRes.status, 200);
    assert.strictEqual(reviewRes.data.book.averageRating, 5);

    // 5. Borrow -> Librarian Approve -> Return -> Librarian Verify
    const borrowReq = await req(
      'POST',
      '/borrows',
      { bookId, durationDays: 14, notes: 'Automated test borrow' },
      memberToken
    );
    assert.strictEqual(borrowReq.status, 201);
    const borrowId = borrowReq.data.borrowRequest._id;

    const approveBorrow = await req('PUT', `/borrows/${borrowId}/approve`, {}, libToken);
    assert.strictEqual(approveBorrow.status, 200);
    assert.strictEqual(approveBorrow.data.borrowRequest.status, 'borrowed');

    const bookAfterBorrow = await req('GET', `/books/${bookId}`);
    assert.strictEqual(bookAfterBorrow.data.book.availableCopies, 1);

    const returnReq = await req(
      'POST',
      '/returns',
      { borrowRequestId: borrowId, conditionOnReturn: 'Good', notes: 'Clean return' },
      memberToken
    );
    assert.strictEqual(returnReq.status, 201);
    const returnId = returnReq.data.returnRecord._id;

    const verifyReturn = await req('PUT', `/returns/${returnId}/verify`, {}, libToken);
    assert.strictEqual(verifyReturn.status, 200);
    assert.strictEqual(verifyReturn.data.returnRecord.status, 'verified');

    const bookAfterReturn = await req('GET', `/books/${bookId}`);
    assert.strictEqual(bookAfterReturn.data.book.availableCopies, 2);

    // 6. Donation -> Admin Approve -> Catalog Creation
    const donRes = await req(
      'POST',
      '/donations',
      {
        title: `Donated Test Volume ${Date.now()}`,
        author: 'Community Donor',
        category: catId,
        condition: 'Like New',
      },
      memberToken
    );
    assert.strictEqual(donRes.status, 201);
    const donId = donRes.data.donation._id;

    const approveDon = await req(
      'PUT',
      `/donations/${donId}/review`,
      { status: 'approved', reviewNotes: 'Great condition!' },
      adminToken
    );
    assert.strictEqual(approveDon.status, 200);
    assert.strictEqual(approveDon.data.donation.status, 'approved');
    assert(approveDon.data.donation.createdBook, 'Expected approved donation to create catalog book');

    // 7. Exchange Listing -> Proposal -> Accept
    const listingRes = await req(
      'POST',
      '/exchanges/listings',
      {
        offeredBookTitle: 'The Hobbit',
        offeredBookAuthor: 'J.R.R. Tolkien',
        offeredBookCondition: 'Like New',
        wantedBookTitle: 'Dune',
      },
      memberToken
    );
    assert.strictEqual(listingRes.status, 201);
    const listingId = listingRes.data.listing._id;

    const swapOffer = await req(
      'POST',
      '/exchanges/requests',
      {
        listingId,
        requesterBookTitle: 'Dune',
        requesterBookAuthor: 'Frank Herbert',
        message: 'Happy to swap!',
      },
      libToken
    );
    assert.strictEqual(swapOffer.status, 201);
    const swapReqId = swapOffer.data.exchangeRequest._id;

    const acceptSwap = await req(
      'PUT',
      `/exchanges/requests/${swapReqId}/respond`,
      { action: 'accept' },
      memberToken
    );
    assert.strictEqual(acceptSwap.status, 200);

    // 8. Admin Dashboard Analytics & Notifications
    const adminDash = await req('GET', '/admin/dashboard', null, adminToken);
    assert.strictEqual(adminDash.status, 200);
    assert(adminDash.data.kpis.totalTitles >= 13);

    const notifs = await req('GET', '/notifications', null, memberToken);
    assert.strictEqual(notifs.status, 200);
    assert(notifs.data.notifications.length >= 2, 'Expected notifications for borrow/return/donation');

    console.log('ALL BOOKBRIDGE API END-TO-END TESTS PASSED!');
  } finally {
    server.close();
  }
}

runTests().catch((err) => {
  console.error('TEST FAILURE:', err);
  process.exit(1);
});
