const request = require('supertest');
const app = require('../app');

const creds = (email, pw = 'motdepasse1', confirm = pw) =>
  ({ username: email, password: pw, confirm_password: confirm });

describe('inscription', () => {
  test('crée un compte et connecte', async () => {
    const agent = request.agent(app);
    const res = await agent.post('/register').type('form').send(creds('a@test.fr'));
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/');
    const home = await agent.get('/');
    expect(home.text).toContain('a@test.fr');
  });

  test('email déjà utilisé -> 409', async () => {
    await request(app).post('/register').type('form').send(creds('dup@test.fr'));
    const res = await request(app).post('/register').type('form').send(creds('dup@test.fr'));
    expect(res.status).toBe(409);
    expect(res.text).toContain('déjà utilisée');
  });

  test('email insensible à la casse', async () => {
    await request(app).post('/register').type('form').send(creds('Case@Test.fr'));
    const res = await request(app).post('/register').type('form').send(creds('case@test.fr'));
    expect(res.status).toBe(409);
  });

  test.each([
    ['email invalide', creds('pasunemail'), 'invalide'],
    ['mot de passe court', creds('b@test.fr', 'court'), '8 caractères'],
    ['mot de passe trop long', creds('b@test.fr', 'x'.repeat(73)), 'trop long'],
    ['confirmation différente', creds('b@test.fr', 'motdepasse1', 'autrechose1'), 'correspondent pas'],
  ])('refuse : %s', async (_n, body, msg) => {
    const res = await request(app).post('/register').type('form').send(body);
    expect(res.status).toBe(400);
    expect(res.text).toContain(msg);
  });
});

describe('connexion / déconnexion', () => {
  beforeAll(async () => {
    await request(app).post('/register').type('form').send(creds('login@test.fr'));
  });

  const login = (agent, email = 'login@test.fr', password = 'motdepasse1') =>
    agent.post('/login').type('form').send({ username: email, password });

  test('bons identifiants -> 302 et session', async () => {
    const agent = request.agent(app);
    const res = await login(agent);
    expect(res.status).toBe(302);
    expect((await agent.get('/')).text).toContain('login@test.fr');
  });

  test('mauvais mot de passe -> 401', async () => {
    const res = await login(request(app), 'login@test.fr', 'faux');
    expect(res.status).toBe(401);
    expect(res.text).toContain('incorrect');
  });

  test('email inconnu -> même message 401', async () => {
    const res = await login(request(app), 'nobody@test.fr');
    expect(res.status).toBe(401);
    expect(res.text).toContain('incorrect');
  });

  test('GET /login et /register redirigent si déjà connecté', async () => {
    const agent = request.agent(app);
    await login(agent);
    expect((await agent.get('/login')).headers.location).toBe('/');
    expect((await agent.get('/register')).headers.location).toBe('/');
  });

  test('GET /login et /register affichent les formulaires', async () => {
    expect((await request(app).get('/login')).status).toBe(200);
    expect((await request(app).get('/register')).status).toBe(200);
  });

  test('logout détruit la session', async () => {
    const agent = request.agent(app);
    await login(agent);
    const res = await agent.post('/logout');
    expect(res.status).toBe(302);
    expect((await agent.get('/activity')).headers.location).toBe('/login');
  });
});
