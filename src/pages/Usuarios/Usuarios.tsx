import { useEffect, useState } from "react";
import {
    atualizarUsuario,
    excluirUsuario,
    listarUsuarios
} from "../../api/usuario";
import { IconUsers } from "../../components/Icons";
import { obterUsuario } from "../../services/sessaoService";
import type { Usuario } from "../../types/usuario";
import "./Usuarios.css";

type FiltroStatus = "todos" | "ativos" | "inativos";

export default function Usuarios() {
    const usuarioLogado = obterUsuario();

    const [usuarios, setUsuarios] = useState<Usuario[]>([]);
    const [filtro, setFiltro] = useState<FiltroStatus>("todos");
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        carregarUsuarios();
    }, []);

    async function carregarUsuarios() {
        try {
            setCarregando(true);
            const lista = await listarUsuarios();
            setUsuarios(lista);
        } catch (error) {
            console.error("Erro ao carregar usuários:", error);
        } finally {
            setCarregando(false);
        }
    }

    async function handleAlternarStatus(usuario: Usuario) {
        if (usuario.idUsuario === usuarioLogado?.idUsuario) {
            setErro("Você não pode desativar sua própria conta.");
            return;
        }

        const acao = usuario.ativo ? "desativar" : "reativar";
        const confirmou = window.confirm(
            `Deseja realmente ${acao} o usuário "${usuario.nome}"?`
        );
        if (!confirmou) return;

        setErro("");
        try {
            if (usuario.ativo) {
                await excluirUsuario(usuario.idUsuario);
                setUsuarios((prev) =>
                    prev.map((u) =>
                        u.idUsuario === usuario.idUsuario
                            ? { ...u, ativo: false }
                            : u
                    )
                );
            } else {
                const atualizado = await atualizarUsuario(usuario.idUsuario, {
                    nome: usuario.nome,
                    email: usuario.email,
                    tipoUsuario: usuario.tipoUsuario as "Admin" | "Usuario",
                    ativo: true
                });
                setUsuarios((prev) =>
                    prev.map((u) =>
                        u.idUsuario === usuario.idUsuario ? atualizado : u
                    )
                );
            }
        } catch (err: any) {
            setErro(
                err.response?.data?.mensagem || "Erro ao alterar status do usuário."
            );
        }
    }

    async function handleAlternarPerfil(usuario: Usuario) {
        if (usuario.idUsuario === usuarioLogado?.idUsuario) {
            setErro("Você não pode alterar seu próprio perfil aqui.");
            return;
        }

        const novoPerfil = usuario.tipoUsuario === "Admin" ? "Usuario" : "Admin";
        const confirmou = window.confirm(
            `Alterar perfil de "${usuario.nome}" para ${novoPerfil}?`
        );
        if (!confirmou) return;

        setErro("");
        try {
            const atualizado = await atualizarUsuario(usuario.idUsuario, {
                nome: usuario.nome,
                email: usuario.email,
                tipoUsuario: novoPerfil,
                ativo: usuario.ativo
            });
            setUsuarios((prev) =>
                prev.map((u) =>
                    u.idUsuario === usuario.idUsuario ? atualizado : u
                )
            );
        } catch (err: any) {
            setErro(
                err.response?.data?.mensagem || "Erro ao alterar perfil do usuário."
            );
        }
    }

    function obterIniciais(nome: string): string {
        return nome
            .trim()
            .split(" ")
            .slice(0, 2)
            .map((parte) => parte[0]?.toUpperCase() || "")
            .join("");
    }

    const usuariosFiltrados = usuarios.filter((u) => {
        if (filtro === "ativos") return u.ativo;
        if (filtro === "inativos") return !u.ativo;
        return true;
    });

    return (
        <div className="usuarios-container">
            <header className="usuarios-header glass-panel">
                <div className="usuarios-header-info">
                    <div className="usuarios-header-icone">
                        <IconUsers size={24} />
                    </div>
                    <div>
                        <span className="usuarios-tag">Controle de Acesso</span>
                        <h1>Gerenciar Usuários</h1>
                        <p>{usuarios.length} contas registradas</p>
                    </div>
                </div>

                <div className="usuarios-filtros">
                    <button
                        type="button"
                        className={filtro === "todos" ? "ativo" : ""}
                        onClick={() => setFiltro("todos")}
                    >
                        Todos
                    </button>
                    <button
                        type="button"
                        className={filtro === "ativos" ? "ativo" : ""}
                        onClick={() => setFiltro("ativos")}
                    >
                        Ativos
                    </button>
                    <button
                        type="button"
                        className={filtro === "inativos" ? "ativo" : ""}
                        onClick={() => setFiltro("inativos")}
                    >
                        Inativos
                    </button>
                </div>
            </header>

            {erro && <p className="erro-msg">{erro}</p>}

            {carregando ? (
                <div className="estado-vazio">Carregando usuários...</div>
            ) : usuariosFiltrados.length === 0 ? (
                <div className="estado-vazio">Nenhum usuário encontrado neste filtro.</div>
            ) : (
                <div className="usuarios-tabela-wrapper glass-panel">
                    <table className="usuarios-tabela">
                        <thead>
                            <tr>
                                <th>Usuário</th>
                                <th>E-mail</th>
                                <th>Perfil</th>
                                <th>Status</th>
                                <th>Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {usuariosFiltrados.map((usuario) => (
                                <tr key={usuario.idUsuario}>
                                    <td className="usuario-info" data-label="Usuário">
                                        {usuario.fotoPerfil ? (
                                            <img
                                                src={usuario.fotoPerfil}
                                                alt={usuario.nome}
                                            />
                                        ) : (
                                            <span className="avatar-iniciais">
                                                {obterIniciais(usuario.nome)}
                                            </span>
                                        )}
                                        <span className="usuario-nome-texto">{usuario.nome}</span>
                                    </td>

                                    <td data-label="E-mail" className="usuario-email-celula">
                                        {usuario.email}
                                    </td>

                                    <td data-label="Perfil">
                                        <button
                                            type="button"
                                            className={`badge-perfil ${usuario.tipoUsuario.toLowerCase()}`}
                                            onClick={() =>
                                                handleAlternarPerfil(usuario)
                                            }
                                            title="Clique para alternar perfil"
                                        >
                                            {usuario.tipoUsuario}
                                        </button>
                                    </td>

                                    <td data-label="Status">
                                        <span
                                            className={`badge-status ${
                                                usuario.ativo ? "ativo" : "inativo"
                                            }`}
                                        >
                                            {usuario.ativo ? "Ativo" : "Inativo"}
                                        </span>
                                    </td>

                                    <td data-label="Ações">
                                        <button
                                            type="button"
                                            className={
                                                usuario.ativo
                                                    ? "btn-desativar"
                                                    : "btn-reativar"
                                            }
                                            onClick={() =>
                                                handleAlternarStatus(usuario)
                                            }
                                        >
                                            {usuario.ativo ? "Desativar" : "Reativar"}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}