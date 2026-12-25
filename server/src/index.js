import express from 'express';

// db
import pool from './db.js';

import bcrypt from 'bcryptjs';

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

app.post('/auth/register', async (req, res) => {
    const {nome, email, senha } = req.body;

    if (!nome || !email || !senha) {
        return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }

    try {
        const senhaHash = await bcrypt.hash(senha, 10);
        const result = await pool.query(`INSERT INTO users (nome, email, senha_hash)  VALUES ($1, $2, $3) RETURNING id`, [nome, email, senhaHash]);

        res.status(201).json({ id: result.rows[0].id, nome, email });
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).json({ error: 'Email já registrado' });
        }

        console.error('Erro ao registrar usuário:', error);
        res.status(500).json({ error: 'Erro ao registrar usuário' });
    }
})

app.listen(process.env.PORT || 3000, () => {
    console.log(`API rodando em http://localhost:${process.env.PORT || 3000}`);
})