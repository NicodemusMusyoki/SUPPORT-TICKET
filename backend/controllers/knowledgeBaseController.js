const { promisePool } = require('../config/db');

const knowledgeBaseController = {
  // Get all articles
  async getArticles(req, res) {
    try {
      const [articles] = await promisePool.query('SELECT * FROM knowledge_base ORDER BY created_at DESC');
      res.json({ success: true, articles });
    } catch (error) {
      console.error('Get articles error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Get single article
  async getArticle(req, res) {
    try {
      const [articles] = await promisePool.query('SELECT * FROM knowledge_base WHERE id = ?', [req.params.id]);
      if (articles.length === 0) {
        return res.status(404).json({ success: false, message: 'Article not found' });
      }
      res.json({ success: true, article: articles[0] });
    } catch (error) {
      console.error('Get article error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Get popular articles
  async getPopularArticles(req, res) {
    try {
      const [articles] = await promisePool.query('SELECT * FROM knowledge_base ORDER BY helpful DESC LIMIT 5');
      res.json({ success: true, articles });
    } catch (error) {
      console.error('Get popular articles error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Search articles
  async search(req, res) {
    try {
      const { q } = req.query;
      const [articles] = await promisePool.query(
        'SELECT * FROM knowledge_base WHERE title LIKE ? OR content LIKE ? ORDER BY created_at DESC',
        [`%${q}%`, `%${q}%`]
      );
      res.json({ success: true, articles });
    } catch (error) {
      console.error('Search error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Smart search
  async smartSearch(req, res) {
    try {
      const { q } = req.query;
      const [articles] = await promisePool.query(
        'SELECT * FROM knowledge_base WHERE title LIKE ? OR content LIKE ? ORDER BY helpful DESC LIMIT 10',
        [`%${q}%`, `%${q}%`]
      );
      res.json({ success: true, articles });
    } catch (error) {
      console.error('Smart search error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  },

  // Get suggestions based on description
  async getSuggestions(req, res) {
    try {
      const { desc } = req.query;
      const keywords = desc.toLowerCase().split(' ').filter(w => w.length > 3).slice(0, 5);
      
      if (keywords.length === 0) {
        return res.json({ success: true, suggestions: [] });
      }

      let query = 'SELECT * FROM knowledge_base WHERE (';
      const params = [];
      keywords.forEach((kw, i) => {
        if (i > 0) query += ' OR ';
        query += 'title LIKE ? OR content LIKE ?';
        params.push(`%${kw}%`, `%${kw}%`);
      });
      query += ') ORDER BY helpful DESC LIMIT 5';

      const [suggestions] = await promisePool.query(query, params);
      res.json({ success: true, suggestions });
    } catch (error) {
      console.error('Get suggestions error:', error);
      res.json({ success: true, suggestions: [] });
    }
  },

  // Add feedback (helpful/not helpful)
  async addFeedback(req, res) {
    try {
      const { id } = req.params;
      const { helpful } = req.body;
      
      const field = helpful ? 'helpful' : 'not_helpful';
      await promisePool.query(`UPDATE knowledge_base SET ${field} = ${field} + 1 WHERE id = ?`, [id]);
      res.json({ success: true });
    } catch (error) {
      console.error('Add feedback error:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

module.exports = knowledgeBaseController;