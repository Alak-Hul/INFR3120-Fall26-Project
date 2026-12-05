let express = require('express');
let router = express.Router();
let mongoose = require('mongoose');
let passport = require('passport');

let movie = require('../models/movie');
let User = require('../models/user');

// Guard middleware for protected routes
function requireAuth(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.redirect('/login');
  }
  next();
}

// GET Login page
router.get('/login', (req, res) => {
  if (!req.user) {
    res.render('auth/login', {
      title: 'Login',
      message: req.flash('loginMessage'),
      displayName: ''
    });
  } else {
    return res.redirect('/');
  }
});

// POST Login
router.post('/login', (req, res, next) => {
  passport.authenticate('local', (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      req.flash('loginMessage', 'Authentication Error');
      return res.redirect('/login');
    }
    req.login(user, (err) => {
      if (err) return next(err);
      return res.redirect('/');
    });
  })(req, res, next);
});

// GET Register page
router.get('/register', (req, res) => {
  if (!req.user) {
    res.render('auth/register', {
      title: 'Register',
      message: req.flash('registerMessage'),
      displayName: ''
    });
  } else {
    return res.redirect('/');
  }
});

// POST Register
router.post('/register', async (req, res) => {
  try {
    let newUser = new User({
      username: req.body.username,
      email: req.body.email,
      displayName: req.body.displayName
    });

    await User.register(newUser, req.body.password);

    passport.authenticate('local')(req, res, () => {
      res.redirect('/');
    });
  } catch (err) {
    req.flash('registerMessage', err.name === 'UserExistsError'
      ? 'Registration Error: User already exists!'
      : 'Registration Error');
    return res.redirect('/register');
  }
});

// GET Logout
router.get('/logout', (req, res, next) => {
  req.logout((err) => {
    if (err) return next(err);
    res.redirect('/');
  });
});

/* Read Operation */
router.get('/', requireAuth, async (req, res, next) => {
  try {
    let dbQuery = {};

    if (req.query.searchQuery) {
      dbQuery.title = { $regex: req.query.searchQuery, $options: 'i' };
    }

    if (req.user) dbQuery.userId = req.user._id;

    const MovieList = await movie.find(dbQuery);
    res.render('movies/list', {
      title: 'Movies',
      MovieList: MovieList,
      displayName: req.user ? req.user.displayName : ''
    });
  } catch (err) {
    console.log(err);
    res.render('movies/list', {
      title: 'Movies',
      MovieList: [],
      displayName: req.user ? req.user.displayName : '',
      error: 'Error on Server'
    });
  }
});

/* Create Operation */
router.get('/add', requireAuth, async (req, res, next) => {
  try {
    res.render('movies/add', {
      title: 'Add movie',
      displayName: req.user ? req.user.displayName : ''
    });
  } catch (err) {
    console.error(err);
    res.render('movies/list', {
      title: 'Movies',
      MovieList: [],
      displayName: req.user ? req.user.displayName : '',
      error: 'Error on Server'
    });
  }
});

router.post('/add', requireAuth, async (req, res, next) => {
  try {
    let newMovie = new movie({
      title: req.body.title,
      director: req.body.director,
      releaseYear: req.body.releaseYear,
      description: req.body.description,
      userId: req.user._id
    });
    await movie.create(newMovie);
    res.redirect('/');
  } catch (err) {
    console.error(err);
    res.render('movies/add', {
      title: 'Add movie',
      displayName: req.user ? req.user.displayName : '',
      error: 'Error on Server'
    });
  }
});

/* Update Operation */
router.get('/edit/:id', requireAuth, async (req, res, next) => {});
router.post('/edit/:id', requireAuth, async (req, res, next) => {});

/* Delete Operation */
router.get('/delete/:id', requireAuth, async (req, res, next) => {});

module.exports = router;