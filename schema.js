const Joi= require('joi')
let default_img='https://images.unsplash.com/photo-1625505826533-5c80aca7d157?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8Y2h8fGV4YW1wbGV8ZW58MHx8MHx8&auto=format&fit=crop&w=800&q=60'

// module.exports.listingSchema= Joi.object({
//     listing: Joi.object({
//         title:  Joi.string().required(),
//         description:  Joi.string().required() ,
//         location:  Joi.string().required()  ,
//         price:   Joi.number().required() ,
//         image:   Joi.string().allow('',null),
//     }).required(),
// })
module.exports.listingSchema = Joi.object({
    listing: Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        location: Joi.string().required(),
        country: Joi.string().required(),
        price: Joi.number().required(), 
        image: Joi.object({
            url: Joi.string().uri().allow('', null).default({url:default_img})
        }).default({url: default_img}) 
    }).required()
}); 



module.exports.reviewSchema = Joi.object({
    review : Joi.object({
        rating: Joi.number().required().min(1).max(5),
        comment: Joi.string().required(),
    }).required()
});