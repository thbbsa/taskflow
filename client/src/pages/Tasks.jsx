import { useEffect } from 'react';
import { useState } from 'react';

function Tasks() {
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

    return (
    <div>
        <h1>Minhas Tarefas</h1>
        <ul>
            {tarefas.map(tarefa => {
                return <li key={tarefa.id}> {tarefa.titulo}</li>
            })}
        </ul>
    </div>
);
}

export default Tasks;