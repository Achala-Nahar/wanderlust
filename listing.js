  const express= require('express')
  const router= express.Router({mergeParams: true})  
const ExpressError= require('../utils/ExpressError.js')
const wrapAsync = require('../utils/wrapAsync.js')
const {listingSchema}= require('../schema.js')
const {reviewSchema}= require('../schema.js')
const Listing=require('../models/listing.js')
const flash = require('connect-flash')
const {isLoggedIn}=require('../middlewares.js')
let default_img='https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Y2h8fGV4YW1wbGV8ZW58MHx8MHx8&auto=format&fit=crop&w=800&q=60'
// const validateListing=(req,res,next)=>{
//    let {error} = listingSchema.validate(req.body)
//    if(error){
//     let errMsg= error.details.map((el)=>el.message).join(',')
//     throw new ExpressError(400,errMsg)
//    }
//    else{
//     next()
//    }
// }

const validateListing = (req, res, next) => {
    const { error, value } = listingSchema.validate(req.body);
    
    if (error) {
        const errMsg = error.details.map(el => el.message).join(',');
        throw new ExpressError(400, errMsg);
    } else {
        req.body = value; 
        next();
    }
};




router.get("/", wrapAsync(async (req, res) => {
  const allListings = await Listing.find({});
  for(listing of allListings){
     if (!listing.image || !listing.image.url) {
    listing.image = { url: default_img };
     } 
  }
  
  res.render("listings/index.ejs", { allListings });
}));

//New Route
router.get("/new",isLoggedIn, (req, res) => {
  res.render("listings/new.ejs");
});

//Show Route
router.get("/:id",wrapAsync( async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id).populate('reviews').populate('owner')
   if(!listing){
     req.flash('error','The listing you requested for does not exist')
     return res.redirect('/listings')
   }
  if (!listing.image || !listing.image.url) {
    listing.image = { url: default_img };
} 
  
  console.log(listing)
  res.render("listings/show.ejs", { listing });
}));

//Create Route
  router.post("/",isLoggedIn,validateListing, wrapAsync(async (req, res) => {
    if(!req.body.listing || !req.body){
      throw new ExpressError(400,'send valid data for listing')
    }
    const newListing = new Listing(req.body.listing);
  //    if (!newListing.image || !newListing.image.url) {
  //     newListing.image = { url: default_img };
  // } 
    newListing.owner=req.user._id

    await newListing.save();
    console.log(newListing.toObject())
    console.log(newListing.owner)
    req.flash('success','new listing created!!')
    res.redirect("/listings");
  }));

//Edit Route
router.get("/:id/edit",isLoggedIn, wrapAsync(async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
   if(!listing){
     req.flash('error','The listing you requested for does not exist')
     return res.redirect('/listings')
   }    
  res.render("listings/edit.ejs", { listing });
}));

//Update Route
router.put("/:id",isLoggedIn,validateListing, wrapAsync(async (req, res) => {
  let { id } = req.params;
  let listing= await findById(id);
  if(currUser && !listing.owner._id.equals(res.locals.currUser._id)){
          req.flash('error','You dont have permission to edit this listing')
          res.redirect(`/listings/${id}`)
  }
  await Listing.findByIdAndUpdate(id, { ...req.body.listing });
  req.flash('success','Listing updated!')   
  res.redirect(`/listings/${id}`);
}));

//Delete Route
router.delete("/:id",isLoggedIn, wrapAsync(async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
  req.flash('success','Listing deleted!!')
  res.redirect("/listings");
})) ;


module.exports=router




