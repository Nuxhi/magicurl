var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var session = require('express-session');




// déclaration des routes
var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var linksRouter = require('./routes/links');

var app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

if (process.env.NODE_ENV !== 'test') app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// Sessions (store en mémoire : à remplacer en production)
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-a-changer',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 7 * 24 * 60 * 60 * 1000 }
}));

// Rend l'utilisateur connecté disponible dans toutes les vues EJS
app.use(function(req, res, next) {
  res.locals.user = req.session.user || null;
  next();
});


//Ici on déclare les route que l'on veux utilisé, les routes déclarer ici doivent exister dans 
//le dossier routes, sinon il y aura une erreur 404
app.use('/', indexRouter);

app.use('/users', usersRouter);
app.use('/', linksRouter);


// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});


//////////////////////////////////////////////////////
// A modifier plus tard vue que j'ai desactivé Jade //
//////////////////////////////////////////////////////

// error handler
app.use(function(err, req, res, next) {
  // set locals, only providing error in development
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};

  // render the error page
  res.status(err.status || 500);
  res.render('error');
  
});

module.exports = app;
