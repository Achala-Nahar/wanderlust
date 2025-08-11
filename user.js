const express= require('express')
const router= express.Router({mergeParams: true}) 
const User= require('../models/user.js')
const wrapAsync = require('../utils/wrapAsync.js')


router.get('/',(req,res)=>{
     res.render('./users/signup.ejs')
})

router.post('/',wrapAsync(async(req,res)=>{
     try{
          let {username,email,password}=req.body
     const newuser = new User({
          username,email
     })
     let regUser=await User.register(newuser,password)
     console.log(regUser)
     req.login(regUser,(err)=>{
          if(err){
               return next(err)
          }
           req.flash('success','Welcome to Wanderlust')
     res.redirect('/listings')     
     })
     }
     catch(e){
          req.flash('error',e.message)
          res.redirect('/signup')
     }

}))





module.exports = router