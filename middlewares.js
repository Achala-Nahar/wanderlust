module.exports.isLoggedIn=(req,res,next)=>{
       if(!req.isAuthenticated()){
             req.session.redirectUrl=req.originalUrl
             req.flash('error',`You must be logged in to ${req.method.toLowerCase()} a listing!`)
             return res.redirect('/login')      
  }
  next()
}



module.exports.saveRedirectURL=(req,res,next)=>{
  if(req.session.redirectUrl){
       res.locals.redirectUrl=req.session.redirectUrl
  }
  next()
}