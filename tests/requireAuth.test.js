const requireAuth = require('../middleware/requireAuth');

describe('requireAuth', () => {
  test('appelle next() si connecté', () => {
    const next = jest.fn();
    const res = { redirect: jest.fn() };
    requireAuth({ session: { user: { id: 1 } } }, res, next);
    expect(next).toHaveBeenCalled();
    expect(res.redirect).not.toHaveBeenCalled();
  });

  test('redirige vers /login si non connecté', () => {
    const next = jest.fn();
    const res = { redirect: jest.fn() };
    requireAuth({ session: {} }, res, next);
    expect(res.redirect).toHaveBeenCalledWith('/login');
    expect(next).not.toHaveBeenCalled();
  });

  test('redirige vers /login sans session', () => {
    const res = { redirect: jest.fn() };
    requireAuth({}, res, jest.fn());
    expect(res.redirect).toHaveBeenCalledWith('/login');
  });
});
