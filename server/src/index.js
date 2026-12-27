import express from 'express';

// db
import pool from './db.js';

import bcrypt from 'bcryptjs';

import jwt from 'jsonwebtoken';

import authMiddleware from './auth.js';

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

app.post('/auth/login', async (req, res) => {
    const {email, senha } = req.body;

    if (!email || !senha) {
        return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    try {
        const result = await pool.query(`SELECT id, nome, email, senha_hash FROM users WHERE email = $1`, [email]);

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        const user = result.rows[0];
        const senhaValida = await bcrypt.compare(senha, user.senha_hash);

        if (!senhaValida)  {
            return res.status(401).json({ error: 'Credenciais inválidas' });
        }

        const token = jwt.sign({  id: user.id, nome: user.nome, email: user.email }, process.env.JWT_SECRET, { expiresIn: '8h' });

        res.json({ token });
    } catch (error) {
        console.error('Erro ao fazer login:', error);
        res.status(500).json({ error: 'Erro ao fazer login' });
    }
})

app.get('/auth/me', authMiddleware, async (req, res) => {
    res.json({ userId: req.userId, nome: req.userNome, email: req.userEmail });
});

app.post('/tasks', authMiddleware, async (req, res) =>  {
    const { titulo, descricao, prioridade, prazo } = req.body;

    if (!titulo) {
        return res.status(400).json({ error: 'O campo título é obrigatório' });
    }

     try {
        const result = await pool.query(`
            INSERT INTO tasks (titulo, descricao, prioridade, prazo, user_id)
            VALUES ($1, $2, $3, $4, $5)
            RETURNING id, titulo, descricao, status, prioridade, prazo
        `, [titulo, descricao, prioridade || 'media', prazo || null, req.userId]);

        res.status(201).json(result.rows[0]);
    } catch (error) {
    
        console.error('Erro ao criar tarefa:', error);
        res.status(500).json({ error: 'Erro ao criar tarefa' });
    }
})

app.get('/tasks', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query(`
            SELECT id, titulo, descricao, status, prioridade, prazo
            FROM tasks
            WHERE user_id = $1 Order BY prazo ASC
        `, [req.userId]);

        res.json(result.rows);
    } catch (error) {
        console.error('Erro ao buscar tarefas:', error);
        res.status(500).json({ error: 'Erro ao buscar tarefas' });  
    }
})

app.delete('/tasks/:id', authMiddleware, async (req, res) => {
    const taskId = req.params.id;

    try {
        const result = await pool.query(`
        DELETE FROM tasks WHERE id = $1 AND user_id = $2
        `, [taskId, req.userId]);

        if (result.rowCount === 0) {
            return res.status(404).json({ error: 'Tarefa não encontrada ou não pertence ao usuário' });
        }

        res.json({ message: 'Tarefa excluída com sucesso' });
    } catch (error) {
        console.error('Erro ao excluir tarefa:', error);
        res.status(500).json({ error: 'Erro ao excluir tarefa' });
    }
})

app.listen(process.env.PORT || 3000, () => {
    console.log(`API rodando em http://localhost:${process.env.PORT || 3000}`);
})