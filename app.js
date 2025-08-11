const express = require("express");
const app = express();
const session=require('express-session')
const {listingSchema}= require('./schema.js')
const {reviewSchema}= require('./schema.js')
const mongoose = require("mongoose");
const Listing = require("./models/listing.js");
const Review = require('./models/review.js')
const path = require("path");
const flash= require('connect-flash')
const methodOverride = require("method-override");
const wrapAsync = require('./utils/wrapAsync.js')
const ExpressError= require('./utils/ExpressError.js')
const ejsMate=require('ejs-mate')
const listingRouter=require('./routes/listing.js')
const reviewRouter=require('./routes/review.js')
const userRouter = require('./routes/user.js')
const passport= require('passport')
const localStrategy = require('passport-local')
const {saveRedirectURL}= require('./middlewares.js')
let User = require('./models/user.js')







app.use(express.static(path.join(__dirname,'/public')))
app.engine('ejs',ejsMate)
const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";

main()
  .then(() => {
    console.log("connected to DB");
  })
  .catch((err) => {
    console.log(err);
  });

async function main() {
  await mongoose.connect(MONGO_URL);
}

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(methodOverride("_method")); 
const sessionOptions = {
  secret: "mysupersecretcode",
  resave: false,
  saveUninitialized: true,  
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

app.use(session(sessionOptions));
app.use(passport.initialize())
app.use(passport.session())
app.use(flash())  
passport.use(new localStrategy(User.authenticate()))

passport.serializeUser(User.serializeUser())
passport.deserializeUser(User.deserializeUser())



app.use((req,res,next)=>{
  res.locals.success= req.flash('success')
  res.locals.error= req.flash('error')
  res.locals.currUser= req.user
  next()
})


app.get("/", (req, res) => {
  res.send("Hi, I am root");
});
app.get('/login',(req,res)=>{
  res.render('./users/login.ejs')
})

app.post('/login',saveRedirectURL,passport.authenticate('local',{failureRedirect:'/login',failureFlash:true}),async(req,res)=>{
    req.flash('success','Logged in successfully,Welcome!')
    let redirectUrl = res.locals.redirectUrl || '/listings'
    res.redirect(redirectUrl)
})

app.get('/logout',(req,res,next)=>{
     req.logOut((err)=>{
     if(err){
      return next(err)
     }
     req.flash('success','log out was successful')
     return res.redirect('/listings')
  })
    
})


app.use('/listings',listingRouter)
app.use('/signup',userRouter)

app.use('/listings/:id/reviews',reviewRouter)

// Catch-all route (should come before error handler)
app.all('/{*any}', (req, res, next) => {
  next(new ExpressError(404, 'Page not found'));
});

// Error handler (at the bottom)
app.use((err, req, res, next) => {
  const { statusCode = 500, message = 'Something went wrong' } = err;
 res.status(statusCode).render('error.ejs',{message})
});
          

app.listen(8080, () => {
  console.log("server is listening to port 8080");
});