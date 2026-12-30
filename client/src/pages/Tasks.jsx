import { useEffect } from 'react';
import { useState } from 'react';
import { Link, CalendarDays } from 'lucide-react';

import '../styles/Tasks.css';

const colunas = [
    { status: 'pendente', nome: 'Pendente' },
    { status: 'em_andamento', nome: 'Em andamento' },
    { status: 'concluida', nome: 'Concluída' },
];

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
            <header className='topo'>
                <h2>TaskFlow</h2>
            </header>

            <div className='corpo'>
                <aside className='sidebar'>
                    <button onClick={sair}>Sair</button>
                </aside>

                <main className='conteudo'>
                    <h1>Minhas Tarefas</h1>
                    <div className="quadro">
                        {colunas.map(coluna => {
                            const lista = tarefas.filter(t => t.status === coluna.status);

                            return (
                                <section className="coluna" key={coluna.status}>
                                    <h2><i className={`ponto ${coluna.status}`}></i>{coluna.nome}<span>{lista.length}</span></h2>

                                    {lista.map(t => (
                                        <div className="cartao" key={t.id}>

                                            <div className="cartao-header">
                                                <span className="cartao-id">
                                                    T-{String(t.id).padStart(3, '0')}
                                                </span>

                                                <div className="cartao-links">
                                                    <Link size={16} />
                                                    <span>{t.dependencias?.length ?? 0}</span>
                                                </div>
                                            </div>

                                            <div className="cartao-body">
                                                <h3 className="cartao-titulo">{t.titulo}</h3>

                                                <div className="cartao-tags">
                                                    {t.tags?.map(tag => (
                                                        <span className="tag" key={tag}>
                                                            #{tag}
                                                        </span>
                                                    ))}
                                                </div>

                                                <span className={`etiqueta ${t.prioridade}`}>
                                                    {t.prioridade}
                                                </span>
                                            </div>

                                            <div className="cartao-footer">
                                                <CalendarDays size={14} />

                                                <small className="cartao-prazo">
                                                    {t.prazo
                                                        ? new Date(t.prazo).toLocaleDateString('pt-BR')
                                                        : 'Sem prazo'}
                                                </small>
                                            </div>

                                        </div>
                                    ))}

                                    {lista.length === 0 && <div className="vazio">Nenhuma tarefa</div>}
                                </section>
                            );
                        })}
                    </div>
                </main>
            </div>
        </div>
    );
}

export default Tasks;