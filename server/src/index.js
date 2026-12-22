import express from 'express';

// db
import pool from './db.js';

const app = express();
app.use(express.json());

app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});         

app.get('/sobre', (req, res) => {
    res.json({
        projeto: 'TaskFlow',
        autor: 'Thiago',
        tecnologias: ['React', 'Node.js', 'Express', 'PostgreSQL', 'JWT'],
    });
})

app.get('/health/db', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({ status: 'ok', db: 'connected', hora: result.rows[0].now });
    } catch (error) {
        console.error('Erro no banco:', error);
        res.status(500).json({ status: 'error', db: 'disconnected' });
    }
});

app.listen(process.env.PORT || 3000, () => {
    console.log(`API rodando em http://localhost:${process.env.PORT || 3000}`);
})