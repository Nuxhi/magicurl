const request = require('supertest');
const app = require('../app');

const shorten = (agent, url) => agent.post('/shorturl').send({ url });

async function loggedAgent(email) {
  const agent = request.agent(app);
  await agent.post('/register').type('form')
    .send({ username: email, password: 'motdepasse1', confirm_password: 'motdepasse1' });
  return agent;
}

describe('POST /shorturl', () => {
  test('refuse sans url', async () => {
    const res = await request(app).post('/shorturl').send({});
    expect(res.status).toBe(400);
  });

  test.each(['javascript:alert(1)', 'ftp://x.com', 'pasuneurl'])('refuse %s', async (u) => {
    const res = await request(app).post('/shorturl').send({ url: u });
    expect(res.status).toBe(400);
  });

  test('crée un lien (anonyme)', async () => {
    const res = await shorten(request(app), 'https://example.com/anon');
    expect(res.status).toBe(201);
    expect(res.body.shortCode).toMatch(/^[A-Za-z0-9]{6}$/);
  });
});

describe('GET /re/:code', () => {
  test('redirige et compte les clics', async () => {
    const agent = await loggedAgent('clicks@test.fr');
    const { body } = await shorten(agent, 'https://example.com/clicks');

    const r1 = await request(app).get(`/re/${body.shortCode}`);
    expect(r1.status).toBe(302);
    expect(r1.headers.location).toBe('https://example.com/clicks');
    await request(app).get(`/re/${body.shortCode}`);

    const page = await agent.get('/activity');
    expect(page.text).toContain(`/re/${body.shortCode}`);
    expect(page.text).toMatch(/<td>2<\/td>/);
  });

  test('code inconnu -> 404', async () => {
    expect((await request(app).get('/re/zzzzzz')).status).toBe(404);
  });
});

describe('/activity', () => {
  test('redirige vers /login si anonyme', async () => {
    const res = await request(app).get('/activity');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
  });

  test("ne montre que les liens de l'utilisateur", async () => {
    const a = await loggedAgent('alice@test.fr');
    const b = await loggedAgent('bob@test.fr');
    await shorten(a, 'https://example.com/alice-only');
    await shorten(b, 'https://example.com/bob-only');
    const page = await a.get('/activity');
    expect(page.text).toContain('alice-only');
    expect(page.text).not.toContain('bob-only');
  });

  test("recherche dans les URLs d'origine sans inclure les liens d'un autre utilisateur", async () => {
    const a = await loggedAgent('alice-search@test.fr');
    const b = await loggedAgent('bob-search@test.fr');
    await shorten(a, 'https://example.com/original-match');
    await shorten(b, 'https://example.com/original-match-private');

    const page = await a.get('/activity?q=original-match');
    expect(page.text).toContain('original-match</td>');
    expect(page.text).not.toContain('original-match-private');
    expect(page.text).toContain('name="q"');
  });

  test('message si aucun lien', async () => {
    const c = await loggedAgent('empty@test.fr');
    expect((await c.get('/activity')).text).toContain('aucun lien');
  });

  test('affiche 15 liens par page et permet de naviguer', async () => {
    const agent = await loggedAgent('activity-pagination@test.fr');
    for (let i = 1; i <= 16; i++) {
      await shorten(agent, `https://example.com/activity-page-${i}`);
    }

    const firstPage = await agent.get('/activity');
    expect((firstPage.text.match(/<tr>/g) || [])).toHaveLength(16);
    expect(firstPage.text).toContain('activity-page-16');
    expect(firstPage.text).not.toContain('activity-page-1</td>');
    expect(firstPage.text).toMatch(/Page 1 sur \d+/);
    expect(firstPage.text).toContain('href="/activity?page=2"');

    const secondPage = await agent.get('/activity?page=2');
    expect((secondPage.text.match(/<tr>/g) || [])).toHaveLength(2);
    expect(secondPage.text).toContain('activity-page-1');
    expect(secondPage.text).not.toContain('activity-page-2</td>');
    expect(secondPage.text).toMatch(/Page 2 sur \d+/);
  });
});

describe('/world', () => {
  test("public, affiche le pseudo sans exposer l'email", async () => {
    const d = await loggedAgent('carol@test.fr');
    await shorten(d, 'https://example.com/carol-link');
    const res = await request(app).get('/world');
    expect(res.status).toBe(200);
    expect(res.text).toContain('carol-link');
    expect(res.text).toContain('<td>carol</td>');
    expect(res.text).not.toContain('carol@test.fr');
  });

  test("recherche uniquement dans les URLs d'origine", async () => {
    const agent = request(app);
    const { body } = await shorten(agent, 'https://example.com/origin-search-result');

    const matched = await request(app).get('/world?q=origin-search-result');
    expect(matched.text).toContain('origin-search-result');
    expect(matched.text).toContain(`/re/${body.shortCode}`);

    const shortenedOnly = await request(app).get(`/world?q=${body.shortCode}`);
    expect(shortenedOnly.text).not.toContain('origin-search-result');
    expect(shortenedOnly.text).toContain('ne correspond');
  });

  test('lien anonyme -> "Anonyme"', async () => {
    await shorten(request(app), 'https://example.com/anon-world');
    expect((await request(app).get('/world')).text).toContain('Anonyme');
  });

  // Test de pagination 
  test('affiche 15 liens par page et permet de naviguer', async () => {
    const agent = request(app);
    for (let i = 1; i <= 16; i++) {
      await shorten(agent, `https://example.com/world-page-${i}`);
    }

    const firstPage = await agent.get('/world');
    expect((firstPage.text.match(/<tr>/g) || [])).toHaveLength(16);
    expect(firstPage.text).toContain('world-page-16');
    expect(firstPage.text).not.toContain('world-page-1</td>');
    expect(firstPage.text).toMatch(/Page 1 sur \d+/);
    expect(firstPage.text).toContain('href="/world?page=2"');

    const secondPage = await agent.get('/world?page=2');
    const secondPageRows = (secondPage.text.match(/<tr>/g) || []).length;
    expect(secondPageRows).toBeGreaterThan(1);
    expect(secondPageRows).toBeLessThanOrEqual(16);
    expect(secondPage.text).toContain('world-page-1');
    expect(secondPage.text).not.toContain('world-page-2</td>');
    expect(secondPage.text).toMatch(/Page 2 sur \d+/);
  });

  test('échappe le HTML dans les URLs', async () => {
    await shorten(request(app), 'https://example.com/?q=<script>alert(1)</script>');
    const res = await request(app).get('/world');
    expect(res.text).not.toContain('<script>alert(1)</script>');
  });
});

describe('404', () => {
  test('route inconnue', async () => {
    expect((await request(app).get('/nimporte')).status).toBe(404);
  });
});
