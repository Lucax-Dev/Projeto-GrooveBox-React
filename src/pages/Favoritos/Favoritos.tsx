import { useEffect, useState } from "react";
import { listarGeneros } from "../../api/genero";
import { listarMeusFavoritos, removerFavorito } from "../../api/usuario";
import cjDormindo from "../../assets/cj-dormindo.webp";
import { IconHeart, IconPause, IconPlay } from "../../components/Icons";
import { usePlayer } from "../../contexts/PlayerContext";
import type { Genero } from "../../types/genero";
import type { Musica } from "../../types/musica";
import "./Favoritos.css";

export default function Favoritos() {
    const { musicaAtual, tocando, tocarMusica, abrirLetra } = usePlayer();

    const [favoritos, setFavoritos] = useState<Musica[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [generoSelecionado, setGeneroSelecionado] = useState<number | null>(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        carregarDados();

        function sincronizarFavoritos() {
            listarMeusFavoritos()
                .then(setFavoritos)
                .catch(console.error);
        }

        window.addEventListener("favoritosAtualizados", sincronizarFavoritos);
        return () =>
            window.removeEventListener("favoritosAtualizados", sincronizarFavoritos);
    }, []);

    async function carregarDados() {
        try {
            setCarregando(true);
            const [listaFavoritos, listaGeneros] = await Promise.all([
                listarMeusFavoritos(),
                listarGeneros()
            ]);
            setFavoritos(listaFavoritos);
            setGeneros(listaGeneros);
        } catch (error) {
            console.error("Erro ao carregar favoritos:", error);
        } finally {
            setCarregando(false);
        }
    }

    async function handleDesfavoritar(idMusica: number) {
        try {
            await removerFavorito(idMusica);
            setFavoritos((prev) => prev.filter((m) => m.idMusica !== idMusica));
        } catch (error) {
            console.error("Erro ao remover favorito:", error);
        }
    }

    function formatarDuracao(segundos: number): string {
        const min = Math.floor(segundos / 60);
        const seg = segundos % 60;
        return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
    }

    const favoritosFiltrados =
        generoSelecionado === null
            ? favoritos
            : favoritos.filter((m) =>
                  m.generos.some((g) => g.idGenero === generoSelecionado)
              );

    return (
        <div className="favoritos-container">
            <header className="favoritos-header glass-panel">
                <div className="favoritos-header-esquerda">
                    <div className="favoritos-badge-icone">
                        <IconHeart size={28} filled />
                    </div>
                    <div>
                        <span className="favoritos-tag">Sua Coleção</span>
                        <h1>Músicas Curtidas</h1>
                        <p>{favoritos.length} faixas salvas</p>
                    </div>
                </div>

                {favoritosFiltrados.length > 0 && (
                    <button
                        type="button"
                        className="btn-primario favoritos-btn-tocar"
                        onClick={() => tocarMusica(favoritosFiltrados[0], favoritosFiltrados)}
                    >
                        <IconPlay size={16} />
                        <span>Tocar todas</span>
                    </button>
                )}
            </header>

            <div className="filtros-generos">
                <button
                    type="button"
                    className={generoSelecionado === null ? "ativo" : ""}
                    onClick={() => setGeneroSelecionado(null)}
                >
                    Todos
                </button>
                {generos.map((g) => (
                    <button
                        key={g.idGenero}
                        type="button"
                        className={generoSelecionado === g.idGenero ? "ativo" : ""}
                        onClick={() => setGeneroSelecionado(g.idGenero)}
                    >
                        {g.nome}
                    </button>
                ))}
            </div>

            {carregando ? (
                <div className="estado-vazio">Carregando favoritos...</div>
            ) : favoritosFiltrados.length === 0 ? (
                <div className="estado-vazio estado-vazio-ilustrado">
                    <img
                        src={cjDormindo}
                        alt="Nenhuma música favoritada"
                        className="estado-vazio-img"
                    />
                    <h3>Nenhuma música favoritada encontrada</h3>
                    <p>Explore o catálogo e clique no coração para salvar suas faixas favoritas aqui.</p>
                </div>
            ) : (
                <div className="musicas-grid">
                    {favoritosFiltrados.map((musica) => {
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
                                            tocarMusica(musica, favoritosFiltrados);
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

                                    <div className="musica-generos">
                                        {musica.generos.map((g) => (
                                            <span key={g.idGenero}>{g.nome}</span>
                                        ))}
                                    </div>

                                    <div className="musica-rodape">
                                        <span>{formatarDuracao(musica.duracao)}</span>
                                        <div className="musica-rodape-acoes">
                                            <button
                                                type="button"
                                                className="btn-icone favorito-ativo"
                                                title="Remover dos favoritos"
                                                onClick={() =>
                                                    handleDesfavoritar(musica.idMusica)
                                                }
                                            >
                                                <IconHeart size={16} filled />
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
    );
}