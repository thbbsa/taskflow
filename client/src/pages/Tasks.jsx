import { useEffect } from 'react';
import { useState } from 'react';

import '../styles/Tasks.css';

function Tasks({ onLogout }) {
    const [tarefas, setTarefas] = useState([])

    useEffect(() => {
        const buscarTarefas = async () => {
            const response = await fetch('http://localhost:3000/tasks', {
                method: 'GET',
                headers: {
                    Authorization: `Bearer ${localStorage.getItem('token')}`
                }
            })

            const data = await response.json()

            if (response.ok) {
                setTarefas(data)
            } else {
                console.error('Erro ao fazer login:', data.error);
            }
        }

        buscarTarefas()
    }, [])

    const sair = () => {
        localStorage.removeItem('token');
        onLogout(null);
    }

    return (
        <div className='layout'>
            <aside>
                <h2>TaskFlow</h2>
                <button onClick={sair}>Sair</button>
            </aside>

            <main className='conteudo'>
                <h1>Minhas Tarefas</h1>
                <table>
                    <thead>
                        <tr>
                            <th>Tarefa</th>
                            <th>Status</th>
                            <th>Prioridade</th>
                            <th>Prazo</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tarefas.map(tarefa => (
                            <tr key={tarefa.id}>
                                <td>{tarefa.titulo}</td>
                                <td>{tarefa.status}</td>
                                <td>{tarefa.prioridade}</td>
                                <td>{tarefa.prazo ? new Date(tarefa.prazo).toLocaleDateString('pt-BR') : 'Sem prazo'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </main>
        </div>
    );
}

export default Tasks;