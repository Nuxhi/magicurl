var express = require('express');
var bcrypt = require('bcryptjs');
var router = express.Router();
const { createUser, getUserByEmail } = require('./bdService');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index');
});

router.get('/login', function(req, res) {
  if (req.session.user) return res.redirect('/');
  res.render('login', { error: null, email: '' });
});

router.post('/login', function(req, res, next) {
  const email = String(req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const fail = () => res.status(401).render('login', { error: 'Email ou mot de passe incorrect', email });

  getUserByEmail(email, (err, row) => {
    if (err) return next(err);
    if (!row) return fail();
    bcrypt.compare(password, row.password_hash, (err, ok) => {
      if (err) return next(err);
      if (!ok) return fail();
      // régénère la session pour éviter la fixation de session
      req.session.regenerate((err) => {
        if (err) return next(err);
        req.session.user = { id: row.id, email: row.email };
        res.redirect('/');
      });
    });
  });
});

router.get('/register', function(req, res) {
  if (req.session.user) return res.redirect('/');
  res.render('register', { error: null, email: '' });
});

router.post('/register', function(req, res, next) {
  const email = String(req.body.username || '').trim().toLowerCase();
  const password = String(req.body.password || '');
  const confirm = String(req.body.confirm_password || '');
  const fail = (msg, status = 400) => res.status(status).render('register', { error: msg, email });

  if (!EMAIL_RE.test(email)) return fail('Adresse email invalide');
  if (password.length < 8) return fail('Le mot de passe doit faire au moins 8 caractères');
  if (password.length > 72) return fail('Le mot de passe est trop long (72 caractères max)');
  if (password !== confirm) return fail('Les mots de passe ne correspondent pas');

  bcrypt.hash(password, 10, (err, hash) => {
    if (err) return next(err);
    createUser(email, hash, (err, id) => {
      if (err) {
        if (err.code === 'SQLITE_CONSTRAINT') return fail('Cette adresse email est déjà utilisée', 409);
        return next(err);
      }
      req.session.regenerate((err) => {
        if (err) return next(err);
        req.session.user = { id, email };
        res.redirect('/');
      });
    });
  });
});

router.post('/logout', function(req, res, next) {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
});

module.exports = router;
