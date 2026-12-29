import React from 'react';
import { useState } from 'react';
import '../styles/Login.css';

function Login({ onLogin }) {
    const [email, setEmail] = useState('');
    const [senha, setSenha] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        const response = await fetch('http://localhost:3000/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email, senha }),
        })

        const data = await response.json();

        if (response.ok) {
            localStorage.setItem('token', data.token);
            onLogin(data.token);
        } else {
            console.error('Erro ao fazer login:', data.error);
        }
    };

    return (
        <div className="login-page">
            <form className="login-container" onSubmit={handleSubmit}>
            <h1>TaskFlow</h1>

            <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
            <input
                type="password"
                placeholder="Senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
            />

            <button type="submit">Entrar</button>
        </form>
        </div>
    )
}

export default Login;