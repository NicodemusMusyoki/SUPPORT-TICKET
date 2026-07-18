const { promisePool: db } = require('../config/db');

const knowledgeBaseModel = {
    async getArticlesByCategory(category = null) {
        try {
            let sql = `SELECT * FROM knowledge_base`;
            const params = [];
            
            if (category && category !== 'all') {
                sql += ` WHERE category = ?`;
                params.push(category);
            }
            
            sql += ` ORDER BY views DESC`;
            
            const [rows] = await db.query(sql, params);
            return rows;
        } catch (error) {
            console.error('Error in getArticlesByCategory:', error);
            return [];
        }
    },
    
    async getPopularArticles(limit = 5) {
        try {
            const [rows] = await db.query(
                `SELECT * FROM knowledge_base ORDER BY views DESC LIMIT ?`,
                [limit]
            );
            return rows;
        } catch (error) {
            console.error('Error in getPopularArticles:', error);
            return [];
        }
    },
    
    async getArticleById(id) {
        try {
            const [rows] = await db.query(
                `SELECT * FROM knowledge_base WHERE id = ?`,
                [id]
            );
            return rows[0];
        } catch (error) {
            console.error('Error in getArticleById:', error);
            return null;
        }
    },
    
    async incrementViewCount(id) {
        try {
            await db.query(
                `UPDATE knowledge_base SET views = views + 1 WHERE id = ?`,
                [id]
            );
        } catch (error) {
            console.error('Error in incrementViewCount:', error);
        }
    },
    
    async addFeedback(id, isHelpful) {
        try {
            const field = isHelpful ? 'helpful_count' : 'not_helpful_count';
            await db.query(
                `UPDATE knowledge_base SET ${field} = ${field} + 1 WHERE id = ?`,
                [id]
            );
        } catch (error) {
            console.error('Error in addFeedback:', error);
        }
    },
    
    async searchArticles(query, category = null) {
        try {
            let sql = `
                SELECT * FROM knowledge_base 
                WHERE title LIKE ? OR content LIKE ? OR tags LIKE ?
            `;
            const params = [`%${query}%`, `%${query}%`, `%${query}%`];
            
            if (category && category !== 'all') {
                sql += ` AND category = ?`;
                params.push(category);
            }
            
            sql += ` ORDER BY views DESC LIMIT 20`;
            
            const [rows] = await db.query(sql, params);
            return rows;
        } catch (error) {
            console.error('Error in searchArticles:', error);
            return [];
        }
    },
    
    async smartSearch(query) {
        try {
            const [rows] = await db.query(`
                SELECT *,
                       (CASE 
                            WHEN title LIKE ? THEN 10
                            WHEN tags LIKE ? THEN 5
                            WHEN content LIKE ? THEN 2
                            ELSE 0
                        END) as relevance
                FROM knowledge_base 
                WHERE title LIKE ? OR content LIKE ? OR tags LIKE ?
                ORDER BY relevance DESC, views DESC
                LIMIT 5
            `, [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`]);
            
            return rows;
        } catch (error) {
            console.error('Error in smartSearch:', error);
            return [];
        }
    },
    
    async getSuggestedArticles(subject) {
        try {
            const keywords = subject.toLowerCase().split(' ').slice(0, 5);
            let sql = `SELECT * FROM knowledge_base WHERE `;
            const conditions = [];
            const params = [];
            
            keywords.forEach(keyword => {
                if (keyword.length > 3) {
                    conditions.push(`(title LIKE ? OR tags LIKE ?)`);
                    params.push(`%${keyword}%`, `%${keyword}%`);
                }
            });
            
            if (conditions.length === 0) {
                return [];
            }
            
            sql += conditions.join(' OR ');
            sql += ` ORDER BY views DESC LIMIT 3`;
            
            const [rows] = await db.query(sql, params);
            return rows;
        } catch (error) {
            console.error('Error in getSuggestedArticles:', error);
            return [];
        }
    }
};

module.exports = knowledgeBaseModel;