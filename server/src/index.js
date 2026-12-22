import express from 'express';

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


app.listen(process.env.PORT || 3000, () => {
    console.log(`API rodando em http://localhost:${process.env.PORT || 3000}`);
})