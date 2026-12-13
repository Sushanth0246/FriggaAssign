process.env.JWT_SECRET = 'test-secret';

const request = require('supertest');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');

let mongod;
beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
});
afterAll(async () => {
  await mongoose.disconnect();
  await mongod.stop();
});
afterEach(async () => {
  for (const key in mongoose.connection.collections) await mongoose.connection.collections[key].deleteMany({});
});

const signup = async (email = 'a@test.com') => {
  const res = await request(app).post('/api/auth/register').send({ name: 'Test', email, password: 'secret123' });
  return res.body.token;
};
const auth = (token) => ({ Authorization: `Bearer ${token}` });

describe('auth', () => {
  it('registers, hashes the password, and rejects duplicates', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'a@test.com', password: 'secret123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    const stored = await mongoose.connection.collection('users').findOne({ email: 'a@test.com' });
    expect(stored.password).not.toBe('secret123');

    const dup = await request(app).post('/api/auth/register').send({ name: 'A', email: 'a@test.com', password: 'secret123' });
    expect(dup.status).toBe(409);
  });

  it('rejects invalid input and wrong credentials', async () => {
    const bad = await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: '1' });
    expect(bad.status).toBe(400);
    await signup();
    const wrong = await request(app).post('/api/auth/login').send({ email: 'a@test.com', password: 'wrongpass' });
    expect(wrong.status).toBe(401);
  });

  it('blocks protected routes without a token', async () => {
    const res = await request(app).get('/api/expenses');
    expect(res.status).toBe(401);
  });
});

describe('expenses', () => {
  it('creates, lists, updates and deletes an expense', async () => {
    const token = await signup();
    const created = await request(app).post('/api/expenses').set(auth(token)).send({ title: 'Lunch', amount: 120, category: 'Food' });
    expect(created.status).toBe(201);
    const id = created.body.expense._id;

    const list = await request(app).get('/api/expenses').set(auth(token));
    expect(list.body.count).toBe(1);

    const updated = await request(app).put(`/api/expenses/${id}`).set(auth(token)).send({ title: 'Dinner', amount: 200, category: 'Food' });
    expect(updated.body.expense.title).toBe('Dinner');

    const del = await request(app).delete(`/api/expenses/${id}`).set(auth(token));
    expect(del.status).toBe(200);
    expect((await request(app).get('/api/expenses').set(auth(token))).body.count).toBe(0);
  });

  it('validates amount, category and id format', async () => {
    const token = await signup();
    const neg = await request(app).post('/api/expenses').set(auth(token)).send({ title: 'x', amount: -5 });
    expect(neg.status).toBe(400);
    const cat = await request(app).post('/api/expenses').set(auth(token)).send({ title: 'x', amount: 5, category: 'Nope' });
    expect(cat.status).toBe(400);
    const badId = await request(app).delete('/api/expenses/123').set(auth(token));
    expect(badId.status).toBe(400);
  });

  it('keeps each user data private', async () => {
    const t1 = await signup('one@test.com');
    const t2 = await signup('two@test.com');
    const { body } = await request(app).post('/api/expenses').set(auth(t1)).send({ title: 'Secret', amount: 10 });
    const res = await request(app).delete(`/api/expenses/${body.expense._id}`).set(auth(t2));
    expect(res.status).toBe(404);
    expect((await request(app).get('/api/expenses').set(auth(t2))).body.count).toBe(0);
  });

  it('summarises totals by category and filters by category', async () => {
    const token = await signup();
    const add = (title, amount, category) => request(app).post('/api/expenses').set(auth(token)).send({ title, amount, category });
    await add('a', 100, 'Food');
    await add('b', 50.5, 'Food');
    await add('c', 30, 'Transport');

    const sum = await request(app).get('/api/expenses/summary').set(auth(token));
    expect(sum.body.total).toBe(180.5);
    expect(sum.body.byCategory[0]).toMatchObject({ category: 'Food', total: 150.5, count: 2 });

    const filtered = await request(app).get('/api/expenses?category=Transport').set(auth(token));
    expect(filtered.body.count).toBe(1);
  });
});
