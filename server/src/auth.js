import jwt from 'jsonwebtoken';

export default function authMiddleware(req, res, next) {
    const authorization = req.headers['authorization'];

    if (!authorization) {
        return res.status(401).json({ error: 'Token não fornecido' });
    }

    const token = authorization.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.id;
        req.userNome = decoded.nome;
        req.userEmail = decoded.email;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido' });
    }
}