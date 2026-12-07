import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { usePlayer } from "../contexts/PlayerContext";
import { obterUsuario } from "../services/sessaoService";
import {
    IconHeart,
    IconHome,
    IconMusic,
    IconPlaylist,
    IconPlus,
    IconTag,
    IconUsers
} from "./Icons";
import "./MenuLateral.css";

interface SidebarProps {
    abertaMobile: boolean;
    onFecharMobile: () => void;
}

export default function Sidebar({ abertaMobile, onFecharMobile }: SidebarProps) {
    const location = useLocation();
    const navigate = useNavigate();
    const usuario = obterUsuario();
    const ehAdmin = usuario?.tipoUsuario === "Admin";

    const { playlists, criarPlaylist } = usePlayer();
    const [criandoPlaylist, setCriandoPlaylist] = useState(false);
    const [nomeNovaPlaylist, setNomeNovaPlaylist] = useState("");

    function classeAtivo(caminho: string) {
        return location.pathname === caminho ? "ativo" : "";
    }

    function handleCriarPlaylist(e: FormEvent) {
        e.preventDefault();
        if (!nomeNovaPlaylist.trim()) return;
        criarPlaylist(nomeNovaPlaylist);
        setNomeNovaPlaylist("");
        setCriandoPlaylist(false);
        onFecharMobile();
        navigate("/playlists");
    }

    return (
        <>
            {abertaMobile && (
                <div className="sidebar-backdrop" onClick={onFecharMobile} />
            )}

            <aside className={`sidebar ${abertaMobile ? "aberta" : ""}`}>
                {/* Bloco 1: Navegação Principal */}
                <div className="sidebar-card glass-panel">
                    <span className="sidebar-titulo-secao">Menu</span>

                    <nav className="sidebar-nav">
                        <Link
                            to="/home"
                            className={classeAtivo("/home")}
                            onClick={onFecharMobile}
                        >
                            <IconHome size={18} />
                            <span>Catálogo</span>
                        </Link>

                        {ehAdmin ? (
                            <>
                                <Link
                                    to="/generos"
                                    className={classeAtivo("/generos")}
                                    onClick={onFecharMobile}
                                >
                                    <IconTag size={18} />
                                    <span>Gêneros</span>
                                </Link>
                                <Link
                                    to="/usuarios"
                                    className={classeAtivo("/usuarios")}
                                    onClick={onFecharMobile}
                                >
                                    <IconUsers size={18} />
                                    <span>Usuários</span>
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/favoritos"
                                    className={classeAtivo("/favoritos")}
                                    onClick={onFecharMobile}
                                >
                                    <IconHeart size={18} />
                                    <span>Favoritos</span>
                                </Link>
                                <Link
                                    to="/playlists"
                                    className={classeAtivo("/playlists")}
                                    onClick={onFecharMobile}
                                >
                                    <IconPlaylist size={18} />
                                    <span>Playlists</span>
                                </Link>
                            </>
                        )}
                    </nav>
                </div>

                {/* Bloco 2: Biblioteca (Usuário) ou Atalhos (Admin) */}
                <div className="sidebar-card sidebar-biblioteca glass-panel">
                    {ehAdmin ? (
                        <>
                            <span className="sidebar-titulo-secao">Painel Admin</span>
                            <p className="sidebar-texto-apoio">
                                Gerencie o catálogo de músicas, categorias de gêneros e
                                permissões de acesso dos usuários.
                            </p>
                            <button
                                type="button"
                                className="btn-primario sidebar-btn-acao"
                                onClick={() => {
                                    onFecharMobile();
                                    navigate("/home?novaMusica=1");
                                }}
                            >
                                <IconPlus size={16} />
                                <span>Nova Música</span>
                            </button>
                        </>
                    ) : (
                        <>
                            <div className="sidebar-biblioteca-header">
                                <span className="sidebar-titulo-secao">Sua Biblioteca</span>
                                <button
                                    type="button"
                                    className="btn-icone"
                                    title="Nova Playlist"
                                    onClick={() => setCriandoPlaylist((prev) => !prev)}
                                >
                                    <IconPlus size={16} />
                                </button>
                            </div>

                            {criandoPlaylist && (
                                <form
                                    className="sidebar-playlist-form"
                                    onSubmit={handleCriarPlaylist}
                                >
                                    <input
                                        type="text"
                                        placeholder="Nome da playlist..."
                                        value={nomeNovaPlaylist}
                                        onChange={(e) => setNomeNovaPlaylist(e.target.value)}
                                        autoFocus
                                    />
                                    <button type="submit" className="btn-primario">
                                        Criar
                                    </button>
                                </form>
                            )}

                            <div className="sidebar-biblioteca-lista">
                                <Link
                                    to="/favoritos"
                                    className="sidebar-item-biblioteca"
                                    onClick={onFecharMobile}
                                >
                                    <div className="sidebar-item-icone curtidas">
                                        <IconHeart size={16} filled />
                                    </div>
                                    <div>
                                        <strong>Músicas Curtidas</strong>
                                        <span>Favoritos salvos</span>
                                    </div>
                                </Link>

                                {playlists.map((pl) => (
                                    <Link
                                        key={pl.id}
                                        to={`/playlists?id=${pl.id}`}
                                        className="sidebar-item-biblioteca"
                                        onClick={onFecharMobile}
                                    >
                                        <div className="sidebar-item-icone">
                                            <IconMusic size={16} />
                                        </div>
                                        <div>
                                            <strong>{pl.nome}</strong>
                                            <span>{pl.idsMusicas.length} faixas</span>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            <button
                                type="button"
                                className="sidebar-btn-nova-playlist"
                                onClick={() => setCriandoPlaylist(true)}
                            >
                                <IconPlus size={16} />
                                <span>Nova Playlist</span>
                            </button>
                        </>
                    )}
                </div>
            </aside>
        </>
    );
}