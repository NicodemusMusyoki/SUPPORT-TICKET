const express = require('express');
const knowledgeBaseController = require('../controllers/knowledgeBaseController');
const { authenticateToken } = require('../middleware/auth');
const router = express.Router();

router.use(authenticateToken);

router.get('/search', knowledgeBaseController.search);
router.get('/smart-search', knowledgeBaseController.smartSearch);
router.get('/articles', knowledgeBaseController.getArticles);
router.get('/popular', knowledgeBaseController.getPopularArticles);
router.get('/suggestions', knowledgeBaseController.getSuggestions);
router.get('/articles/:id', knowledgeBaseController.getArticle);
router.post('/articles/:id/feedback', knowledgeBaseController.addFeedback);

module.exports = router;
