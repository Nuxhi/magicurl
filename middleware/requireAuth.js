// Redirige vers /login si l'utilisateur n'est pas connecté
module.exports = function requireAuth(req, res, next) {
  if (req.session && req.session.user) return next();
  res.redirect('/login');
};
