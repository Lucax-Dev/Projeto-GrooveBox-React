import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { listarMusicas } from "../../api/musica";
import { IconMusic, IconPause, IconPlay, IconPlus, IconTrash } from "../../components/Icons";
import { usePlayer } from "../../contexts/PlayerContext";
import type { Musica } from "../../types/musica";
import "./Playlists.css";

export default function Playlists() {
    const [searchParams, setSearchParams] = useSearchParams();
    const idSelecionada = searchParams.get("id");

    const {
        playlists,
        musicaAtual,
        tocando,
        criarPlaylist,
        excluirPlaylist,
        adicionarMusicaPlaylist,
        removerMusicaPlaylist,
        tocarMusica,
        abrirLetra
    } = usePlayer();

    const [todasMusicas, setTodasMusicas] = useState<Musica[]>([]);
    const [nomeNovaPlaylist, setNomeNovaPlaylist] = useState("");
    const [musicaParaAdicionar, setMusicaParaAdicionar] = useState<string>("");

    useEffect(() => {
        listarMusicas().then(setTodasMusicas).catch(console.error);
    }, []);

    const playlistAtiva =
        playlists.find((p) => p.id === idSelecionada) ?? playlists[0] ?? null;

    const musicasDaPlaylist = playlistAtiva
        ? todasMusicas.filter((m) => playlistAtiva.idsMusicas.includes(m.idMusica))
        : [];

    function handleCriar(e: FormEvent) {
        e.preventDefault();
        if (!nomeNovaPlaylist.trim()) return;
        const criada = criarPlaylist(nomeNovaPlaylist);
        setNomeNovaPlaylist("");
        setSearchParams({ id: criada.id });
    }

    function handleAdicionarFaixa(e: FormEvent) {
        e.preventDefault();
        if (!playlistAtiva || !musicaParaAdicionar) return;
        adicionarMusicaPlaylist(playlistAtiva.id, Number(musicaParaAdicionar));
        setMusicaParaAdicionar("");
    }

    function formatarDuracao(segundos: number): string {
        const min = Math.floor(segundos / 60);
        const seg = segundos % 60;
        return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
    }

    return (
        <div className="playlists-container">
            <div className="playlists-topbar">
                <div>
                    <h1>Minhas Playlists</h1>
                    <p>Organize suas faixas em coleções personalizadas</p>
                </div>

                <form onSubmit={handleCriar} className="playlists-criar-form">
                    <input
                        type="text"
                        placeholder="Nome da nova playlist..."
                        value={nomeNovaPlaylist}
                        onChange={(e) => setNomeNovaPlaylist(e.target.value)}
                    />
                    <button type="submit" className="btn-primario">
                        <IconPlus size={16} />
                        <span>Criar</span>
                    </button>
                </form>
            </div>

            {playlists.length === 0 ? (
                <div className="estado-vazio">
                    Você ainda não criou nenhuma playlist. Use o campo acima para criar a primeira!
                </div>
            ) : (
                <>
                    <div className="filtros-generos">
                        {playlists.map((pl) => (
                            <button
                                key={pl.id}
                                type="button"
                                className={playlistAtiva?.id === pl.id ? "ativo" : ""}
                                onClick={() => setSearchParams({ id: pl.id })}
                            >
                                {pl.nome} ({pl.idsMusicas.length})
                            </button>
                        ))}
                    </div>

                    {playlistAtiva && (
                        <div className="playlist-detalhe-secao">
                            <div className="playlist-banner glass-panel">
                                <div className="playlist-banner-info">
                                    <div className="playlist-banner-icone">
                                        <IconMusic size={26} />
                                    </div>
                                    <div>
                                        <span className="playlist-tag">Playlist</span>
                                        <h2>{playlistAtiva.nome}</h2>
                                        <p>{musicasDaPlaylist.length} faixas adicionadas</p>
                                    </div>
                                </div>

                                <div className="playlist-banner-acoes">
                                    {musicasDaPlaylist.length > 0 && (
                                        <button
                                            type="button"
                                            className="btn-primario"
                                            onClick={() =>
                                                tocarMusica(musicasDaPlaylist[0], musicasDaPlaylist)
                                            }
                                        >
                                            <IconPlay size={16} />
                                            <span>Tocar</span>
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        className="btn-perigo"
                                        onClick={() => {
                                            excluirPlaylist(playlistAtiva.id);
                                            setSearchParams({});
                                        }}
                                    >
                                        <IconTrash size={16} />
                                        <span>Excluir</span>
                                    </button>
                                </div>
                            </div>

                            <form onSubmit={handleAdicionarFaixa} className="playlist-add-form">
                                <select
                                    value={musicaParaAdicionar}
                                    onChange={(e) => setMusicaParaAdicionar(e.target.value)}
                                >
                                    <option value="">Adicionar música do catálogo...</option>
                                    {todasMusicas
                                        .filter((m) => !playlistAtiva.idsMusicas.includes(m.idMusica))
                                        .map((m) => (
                                            <option key={m.idMusica} value={m.idMusica}>
                                                {m.titulo} — {m.artista}
                                            </option>
                                        ))}
                                </select>
                                <button type="submit" className="btn-primario" disabled={!musicaParaAdicionar}>
                                    <IconPlus size={16} />
                                    <span>Adicionar</span>
                                </button>
                            </form>

                            {musicasDaPlaylist.length === 0 ? (
                                <div className="estado-vazio">
                                    Nenhuma faixa adicionada nesta playlist ainda.
                                </div>
                            ) : (
                                <div className="musicas-grid">
                                    {musicasDaPlaylist.map((musica) => {
                                        const estaAtiva = musicaAtual?.idMusica === musica.idMusica;

                                        return (
                                            <div
                                                key={musica.idMusica}
                                                className={`musica-card ${estaAtiva ? "tocando-agora" : ""}`}
                                            >
                                                <div
                                                    className="musica-capa-wrapper"
                                                    onClick={() => abrirLetra(musica)}
                                                >
                                                    <img
                                                        src={musica.imagemCapa || ""}
                                                        alt={musica.titulo}
                                                    />
                                                    <button
                                                        type="button"
                                                        className="musica-play-flutuante"
                                                        title={estaAtiva && tocando ? "Pausar" : "Tocar"}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            tocarMusica(musica, musicasDaPlaylist);
                                                        }}
                                                    >
                                                        {estaAtiva && tocando ? (
                                                            <IconPause size={18} />
                                                        ) : (
                                                            <IconPlay size={18} />
                                                        )}
                                                    </button>
                                                </div>

                                                <div className="musica-card-corpo">
                                                    <h3 onClick={() => abrirLetra(musica)}>
                                                        {musica.titulo}
                                                    </h3>
                                                    <p className="musica-artista">{musica.artista}</p>

                                                    <div className="musica-rodape">
                                                        <span>{formatarDuracao(musica.duracao)}</span>
                                                        <div className="musica-rodape-acoes">
                                                            <button
                                                                type="button"
                                                                className="btn-icone perigo"
                                                                title="Remover da playlist"
                                                                onClick={() =>
                                                                    removerMusicaPlaylist(
                                                                        playlistAtiva.id,
                                                                        musica.idMusica
                                                                    )
                                                                }
                                                            >
                                                                <IconTrash size={15} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}