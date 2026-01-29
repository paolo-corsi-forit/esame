const router= require('express').Router();
const User = require('../models/User');
 const apiController = require('../controllers/apiController');


 const apiAuth =  (async(req,res,next)=>{
     const apiAuth =req.headers.authorization;

     if(!apiAuth || !apiAuth.startsWith('Bearer')){
         return res.status(401).json({error: "unauthorized"});
     }
     const apiKey = apiAuth.split(' ' )[1];
     
     const user = await User.getUserByApiKey(apiKey);


     
     if(!user){
        return res.status(401).json({error: "unauthorized"});
     }

     req.user = user;
     next();

})


// //get all links for user
router.get('/user', apiAuth, apiController.getUserLinks);
// //get link requested by shortCode
router.get('/links/:shortCode',apiAuth, apiController.getLinkByShortCode);
// //create link
router.post('/links/',apiAuth, apiController.createLink);
// //delete link
router.delete('/links/:shortCode',apiAuth, apiController.deleteLinkByShortCode);



module.exports = router;