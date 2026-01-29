const router= require('express').Router();
 const linkController = require('../controllers/linkController');
  const apiController = require('../controllers/apiController');

const redirectIfNotAuth = ((req,res,next)=>{
     if (req.session.userId) {
         next();
        }
        else {
        res.redirect('/login');
    }
})

router.get('/dashboard/links', redirectIfNotAuth, apiController.getUserLinks);

router.delete('/dashboard/links/:shortCode', redirectIfNotAuth, apiController.deleteLinkByShortCode);

// Dashboard Page
router.get('/dashboard',redirectIfNotAuth ,linkController.dashboardPage);

router.get('/404', linkController.pageError);

router.post('/links', redirectIfNotAuth, linkController.createLink);

router.get('/:shortCode',linkController.redirectToOriginalUrl);

module.exports = router;