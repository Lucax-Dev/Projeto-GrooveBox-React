import { useEffect, useState, type FormEvent } from "react";
import {
    atualizarGenero,
    cadastrarGenero,
    excluirGenero,
    listarGeneros
} from "../../api/genero";
import { IconEdit, IconPlus, IconTag, IconTrash } from "../../components/Icons";
import type { Genero } from "../../types/genero";
import "./Generos.css";

export default function Generos() {
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [novoNome, setNovoNome] = useState("");
    const [idEditando, setIdEditando] = useState<number | null>(null);
    const [nomeEditando, setNomeEditando] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(true);
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        carregarGeneros();
    }, []);

    async function carregarGeneros() {
        try {
            setCarregando(true);
            const lista = await listarGeneros();
            setGeneros(lista);
        } catch (error) {
            console.error("Erro ao carregar gêneros:", error);
        } finally {
            setCarregando(false);
        }
    }

    async function handleCadastrar(e: FormEvent) {
        e.preventDefault();
        setErro("");

        if (!novoNome.trim()) return;

        try {
            setSalvando(true);
            const criado = await cadastrarGenero({ nome: novoNome.trim() });
            setGeneros((prev) => [...prev, criado]);
            setNovoNome("");
        } catch (err: any) {
            setErro(err.response?.data?.mensagem || "Erro ao cadastrar gênero.");
        } finally {
            setSalvando(false);
        }
    }

    function iniciarEdicao(genero: Genero) {
        setIdEditando(genero.idGenero);
        setNomeEditando(genero.nome);
        setErro("");
    }

    async function handleSalvarEdicao(idGenero: number) {
        if (!nomeEditando.trim()) return;
        setErro("");

        try {
            setSalvando(true);
            const atualizado = await atualizarGenero(idGenero, {
                nome: nomeEditando.trim()
            });
            setGeneros((prev) =>
                prev.map((g) => (g.idGenero === idGenero ? atualizado : g))
            );
            setIdEditando(null);
            setNomeEditando("");
        } catch (err: any) {
            setErro(err.response?.data?.mensagem || "Erro ao atualizar gênero.");
        } finally {
            setSalvando(false);
        }
    }

    async function handleExcluir(genero: Genero) {
        const confirmou = window.confirm(
            `Deseja excluir o gênero "${genero.nome}"?`
        );
        if (!confirmou) return;

        setErro("");
        try {
            await excluirGenero(genero.idGenero);
            setGeneros((prev) =>
                prev.filter((g) => g.idGenero !== genero.idGenero)
            );
        } catch (err: any) {
            setErro(err.response?.data?.mensagem || "Erro ao excluir gênero.");
        }
    }

    return (
        <div className="generos-container">
            <header className="generos-header glass-panel">
                <div className="generos-header-info">
                    <div className="generos-header-icone">
                        <IconTag size={24} />
                    </div>
                    <div>
                        <span className="generos-tag">Administração</span>
                        <h1>Gerenciar Gêneros</h1>
                        <p>{generos.length} categorias musicais cadastradas</p>
                    </div>
                </div>

                <form className="novo-genero-form" onSubmit={handleCadastrar}>
                    <input
                        type="text"
                        placeholder="Nome do novo gênero..."
                        required
                        value={novoNome}
                        onChange={(e) => setNovoNome(e.target.value)}
                    />
                    <button type="submit" className="btn-primario" disabled={salvando}>
                        <IconPlus size={16} />
                        <span>Adicionar</span>
                    </button>
                </form>
            </header>

            {erro && <p className="erro-msg">{erro}</p>}

            {carregando ? (
                <div className="estado-vazio">Carregando gêneros...</div>
            ) : generos.length === 0 ? (
                <div className="estado-vazio">Nenhum gênero cadastrado.</div>
            ) : (
                <div className="generos-grid">
                    {generos.map((genero) => (
                        <div key={genero.idGenero} className="genero-card glass-panel">
                            {idEditando === genero.idGenero ? (
                                <div className="genero-edicao">
                                    <input
                                        type="text"
                                        value={nomeEditando}
                                        onChange={(e) =>
                                            setNomeEditando(e.target.value)
                                        }
                                        autoFocus
                                    />
                                    <div className="genero-edicao-acoes">
                                        <button
                                            type="button"
                                            onClick={() => setIdEditando(null)}
                                        >
                                            Cancelar
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-primario"
                                            disabled={salvando}
                                            onClick={() =>
                                                handleSalvarEdicao(genero.idGenero)
                                            }
                                        >
                                            Salvar
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="genero-info">
                                        <span className="genero-dot" />
                                        <span className="genero-badge">
                                            {genero.nome}
                                        </span>
                                    </div>

                                    <div className="genero-acoes">
                                        <button
                                            type="button"
                                            className="btn-icone"
                                            title="Editar gênero"
                                            onClick={() => iniciarEdicao(genero)}
                                        >
                                            <IconEdit size={15} />
                                        </button>
                                        <button
                                            type="button"
                                            className="btn-icone perigo"
                                            title="Excluir gênero"
                                            onClick={() => handleExcluir(genero)}
                                        >
                                            <IconTrash size={15} />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}