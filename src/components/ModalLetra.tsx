import { useEffect, useRef, useState } from "react";
import {
    adicionarFavorito,
    listarMeusFavoritos,
    removerFavorito
} from "../api/usuario";
import { usePlayer } from "../contexts/PlayerContext";
import { obterUsuario } from "../services/sessaoService";
import {
    IconHeart,
    IconNext,
    IconPause,
    IconPlay,
    IconPrev,
    IconRepeat,
    IconShuffle,
    IconVolume
} from "./Icons";
import "./ModalLetra.css";

export default function ModalLetra() {
    const {
        musicaModalLetra,
        musicaAtual,
        tocando,
        fila,
        tempoAtual,
        duracaoAudio,
        aleatorio,
        repetir,
        volume,
        tocarMusica,
        proximaMusica,
        anteriorMusica,
        alternarAleatorio,
        alternarRepetir,
        alterarVolume,
        solicitarSeek,
        fecharLetra
    } = usePlayer();

    const usuario = obterUsuario();
    const ehAdmin = usuario?.tipoUsuario === "Admin";

    const letraRef = useRef<HTMLPreElement | null>(null);
    const [mouseSobreLetra, setMouseSobreLetra] = useState(false);
    const [abaMobile, setAbaMobile] = useState<"capa" | "letra">("capa");
    const [idsFavoritos, setIdsFavoritos] = useState<number[]>([]);
    const [salvandoFavorito, setSalvandoFavorito] = useState(false);

    const estaCarregada = musicaAtual?.idMusica === musicaModalLetra?.idMusica;
    const estaTocandoEsta = tocando && estaCarregada;
    const duracaoTotal =
        estaCarregada && duracaoAudio > 0
            ? duracaoAudio
            : musicaModalLetra?.duracao ?? 0;

    // Carrega os favoritos do usuário sempre que o modal abre
    useEffect(() => {
        if (!musicaModalLetra || ehAdmin || !usuario) return;

        listarMeusFavoritos()
            .then((favoritos) =>
                setIdsFavoritos(favoritos.map((m) => m.idMusica))
            )
            .catch(console.error);
    }, [musicaModalLetra?.idMusica, ehAdmin]);

    // Volta a letra ao topo e reseta para capa ao trocar de música
    useEffect(() => {
        if (letraRef.current) {
            letraRef.current.scrollTop = 0;
        }
        setAbaMobile("capa");
    }, [musicaModalLetra?.idMusica]);

    // Rola a letra proporcionalmente ao progresso da música
    useEffect(() => {
        const container = letraRef.current;
        if (
            !container ||
            !estaTocandoEsta ||
            mouseSobreLetra ||
            duracaoTotal <= 0
        ) {
            return;
        }

        const maximoScroll = container.scrollHeight - container.clientHeight;
        if (maximoScroll <= 0) return;

        const proporcao = Math.min(Math.max(tempoAtual / duracaoTotal, 0), 1);
        container.scrollTo({
            top: maximoScroll * proporcao,
            behavior: "smooth"
        });
    }, [tempoAtual, duracaoTotal, estaTocandoEsta, mouseSobreLetra]);

    if (!musicaModalLetra) return null;

    const temFila = fila.length > 1;
    const curtida = idsFavoritos.includes(musicaModalLetra.idMusica);

    async function handleAlternarFavoritoModal() {
        if (!musicaModalLetra || salvandoFavorito) return;
        const idMusica = musicaModalLetra.idMusica;
        const jaEhFavorito = idsFavoritos.includes(idMusica);

        try {
            setSalvandoFavorito(true);
            if (jaEhFavorito) {
                await removerFavorito(idMusica);
                setIdsFavoritos((prev) => prev.filter((id) => id !== idMusica));
            } else {
                await adicionarFavorito(idMusica);
                setIdsFavoritos((prev) => [...prev, idMusica]);
            }
            window.dispatchEvent(new Event("favoritosAtualizados"));
        } catch (error) {
            console.error("Erro ao atualizar favorito:", error);
        } finally {
            setSalvandoFavorito(false);
        }
    }

    function formatarDuracao(segundos: number): string {
        if (!segundos || Number.isNaN(segundos)) return "00:00";
        const min = Math.floor(segundos / 60);
        const seg = Math.floor(segundos % 60);
        return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
    }

    return (
        <div className="modal-overlay" onClick={fecharLetra}>
            <div
                className="modal-letra spotify-sheet"
                onClick={(e) => e.stopPropagation()}
            >
                <div
                    className="modal-letra-capa-bg"
                    style={{
                        backgroundImage: `url(${musicaModalLetra.imagemCapa || ""})`
                    }}
                />
                <div className="modal-letra-gradiente" />

                <div className="modal-letra-conteudo">
                    <header className="spotify-sheet-topbar">
                        <button
                            type="button"
                            className="btn-minimizar-sheet"
                            onClick={fecharLetra}
                            title="Minimizar player"
                            aria-label="Minimizar player"
                        >
                            <svg
                                width="24"
                                height="24"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.4"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            >
                                <polyline points="6 9 12 15 18 9" />
                            </svg>
                        </button>

                        <div className="spotify-sheet-contexto">
                            <span className="spotify-sheet-label">
                                TOCANDO DO CATÁLOGO
                            </span>
                            <strong className="spotify-sheet-album">
                                {musicaModalLetra.album || "GrooveBox"}
                            </strong>
                        </div>

                        <div className="spotify-mobile-tabs">
                            <button
                                type="button"
                                className={abaMobile === "capa" ? "ativo" : ""}
                                onClick={() => setAbaMobile("capa")}
                            >
                                Capa
                            </button>
                            <button
                                type="button"
                                className={abaMobile === "letra" ? "ativo" : ""}
                                onClick={() => setAbaMobile("letra")}
                            >
                                Letra
                            </button>
                        </div>
                    </header>

                    <div className={`spotify-sheet-main modo-${abaMobile}`}>
                        <div className="spotify-capa-section">
                            <div className="spotify-capa-destaque">
                                <img
                                    src={musicaModalLetra.imagemCapa || ""}
                                    alt={musicaModalLetra.titulo}
                                />
                            </div>

                            <div className="spotify-meta-info">
                                <div
                                    className="spotify-meta-header-row"
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "12px"
                                    }}
                                >
                                    <div className="spotify-meta-textos">
                                        <h2>{musicaModalLetra.titulo}</h2>
                                        <p>
                                            {musicaModalLetra.artista}
                                            {musicaModalLetra.dataLancamento
                                                ? ` • ${musicaModalLetra.dataLancamento.slice(0, 4)}`
                                                : ""}
                                        </p>
                                    </div>

                                    {!ehAdmin && (
                                        <button
                                            type="button"
                                            className={`btn-icone ${curtida ? "favorito-ativo" : ""}`}
                                            disabled={salvandoFavorito}
                                            title={
                                                curtida
                                                    ? "Remover dos favoritos"
                                                    : "Favoritar música"
                                            }
                                            onClick={handleAlternarFavoritoModal}
                                            style={{
                                                width: "42px",
                                                height: "42px",
                                                borderRadius: "50%",
                                                flexShrink: 0,
                                                background: curtida
                                                    ? "rgba(59, 130, 246, 0.2)"
                                                    : "rgba(255, 255, 255, 0.08)",
                                                border: curtida
                                                    ? "1px solid rgba(99, 102, 241, 0.5)"
                                                    : "1px solid rgba(255, 255, 255, 0.14)",
                                                color: curtida
                                                    ? "#60a5fa"
                                                    : "#cbd5e1"
                                            }}
                                        >
                                            <IconHeart
                                                size={20}
                                                filled={curtida}
                                            />
                                        </button>
                                    )}
                                </div>

                                <div className="musica-generos">
                                    {musicaModalLetra.generos.map((g) => (
                                        <span key={g.idGenero}>{g.nome}</span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="spotify-letra-section">
                            <div className="spotify-letra-titulo">Letra</div>
                            <pre
                                ref={letraRef}
                                className="modal-letra-texto"
                                onMouseEnter={() => setMouseSobreLetra(true)}
                                onMouseLeave={() => setMouseSobreLetra(false)}
                            >
                                {musicaModalLetra.letra ||
                                    "Letra não disponível para esta faixa."}
                            </pre>
                        </div>
                    </div>

                    <div className="spotify-controles-footer">
                        <div className="spotify-progresso">
                            <input
                                type="range"
                                min={0}
                                max={duracaoTotal || 30}
                                step={0.1}
                                value={estaCarregada ? tempoAtual : 0}
                                disabled={!estaCarregada}
                                onChange={(e) =>
                                    solicitarSeek(Number(e.target.value))
                                }
                            />
                            <div className="spotify-tempos">
                                <span>
                                    {formatarDuracao(
                                        estaCarregada
                                            ? Math.floor(tempoAtual)
                                            : 0
                                    )}
                                </span>
                                <span>
                                    {formatarDuracao(Math.floor(duracaoTotal))}
                                </span>
                            </div>
                        </div>

                        <div className="spotify-botoes-principais">
                            <button
                                type="button"
                                className={`btn-spotify-secundario ${aleatorio ? "ativo" : ""}`}
                                onClick={alternarAleatorio}
                                title={
                                    aleatorio
                                        ? "Aleatório ativado"
                                        : "Ativar aleatório"
                                }
                            >
                                <IconShuffle size={20} />
                            </button>

                            <button
                                type="button"
                                className="btn-spotify-faixa"
                                onClick={anteriorMusica}
                                disabled={!temFila}
                                title="Anterior"
                            >
                                <IconPrev size={24} />
                            </button>

                            <button
                                type="button"
                                className="btn-spotify-play"
                                onClick={() => tocarMusica(musicaModalLetra)}
                                title={estaTocandoEsta ? "Pausar" : "Tocar"}
                            >
                                {estaTocandoEsta ? (
                                    <IconPause size={26} />
                                ) : (
                                    <IconPlay size={26} />
                                )}
                            </button>

                            <button
                                type="button"
                                className="btn-spotify-faixa"
                                onClick={proximaMusica}
                                disabled={!temFila}
                                title="Próxima"
                            >
                                <IconNext size={24} />
                            </button>

                            <button
                                type="button"
                                className={`btn-spotify-secundario ${repetir ? "ativo" : ""}`}
                                onClick={alternarRepetir}
                                title={
                                    repetir
                                        ? "Repetição ativada"
                                        : "Repetir faixa"
                                }
                            >
                                <IconRepeat size={20} />
                            </button>
                        </div>

                        <div className="spotify-volume-row">
                            <IconVolume size={16} />
                            <input
                                type="range"
                                min={0}
                                max={1}
                                step={0.05}
                                value={volume}
                                onChange={(e) =>
                                    alterarVolume(Number(e.target.value))
                                }
                            />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}