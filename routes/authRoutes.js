const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

const redirectIfAuth = ((req,res,next)=>{
     if (req.session.userId) {
        res.redirect('/dashboard');
    }
    else {
        next();
    }
})

router.get('/', redirectIfAuth, authController.loginPage)

//Login Page
router.get('/login', redirectIfAuth, authController.loginPage);
//Register Page 
router.get('/register', redirectIfAuth, authController.registerPage);

//Handle Login
router.post('/login', redirectIfAuth, authController.login);
//Hande Register
router.post('/register', redirectIfAuth, authController.register);

//Handle Logout
router.get('/logout', authController.logout);

module.exports = router;

