
/* GET home page. */
let express = require('express');
let router = express.Router();
let mongoose = require('mongoose');

let movie = require('../models/movie');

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
      return res.redirect('/movies'); // change to your main movie list route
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
router.post('/register', (req, res) => {
  let newUser = new User({
    username: req.body.username,
    email: req.body.email,
    displayName: req.body.displayName
  });

  User.register(newUser, req.body.password, (err) => {
    if (err) {
      req.flash('registerMessage', err.name === 'UserExistsError'
        ? 'Registration Error: User already exists!'
        : 'Registration Error');
      return res.redirect('/register');
    }
    return passport.authenticate('local')(req, res, () => {
      res.redirect('movies/list');
    });
  });
});

/* Read Operation */
router.get('/',async(req,res,next) => {
    try{
        let dbQuery = {};

        if (req.query.searchQuery) {
            dbQuery = { 
                title: { $regex: req.query.searchQuery, $options: 'i' } 
            };
        }


        const MovieList = await movie.find(dbQuery);
        res.render('movies/list',{
            title:'Movies',
            MovieList:MovieList
        })
    }
    catch(err){
        console.log(err);
        res.render('movies/list',{
            error:'Error on Server'
        })
    }
})
/* Create Operation */
/* Get Operation */
router.get('/add', async(req,res,next)=>{
    try{
        res.render('movies/add',{
            title:'Add movie'
        });
    }
    catch(err){
        console.error(err);
        res.render('movies/list',{
            error:'Error on Server'
        })
    }
})
/* Post operation */
router.post('/add', async(req,res,next)=>{
    try{
        let newMovie = movie({
            "title":req.body.title,
            "director":req.body.director,
            "releaseYear":req.body.releaseYear,
            "description":req.body.description
        });
        movie.create(newMovie).then(()=>{
            res.redirect('/')
        });
    }
    catch(err){
        console.error(err);
        res.render('movies/add',{
            error:'Error on Server'
        })
    }
});
/* Update Operation */
router.post('/edit/:id', async(req,res,next)=>{});
router.get('/edit/:id', async(req,res,next)=>{});
/* Delete Operation */
router.get('/delete/:id', async(req,res,next)=>{});

module.exports = router;