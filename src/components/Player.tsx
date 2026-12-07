import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { buscarAudioPreview } from "../api/audioPreview";
import { usePlayer } from "../contexts/PlayerContext";
import type { Musica } from "../types/musica";
import { IconNext, IconPause, IconPlay, IconPrev, IconVolume } from "./Icons";
import "./Player.css";

interface PlayerProps {
    musica?: Musica | null;
    tocando?: boolean;
    onAlternarPlay?: () => void;
    onProxima?: () => void;
    onAnterior?: () => void;
}

export default function Player(props: PlayerProps) {
    const ctx = usePlayer();
    const musica = props.musica !== undefined ? props.musica : ctx.musicaAtual;
    const tocando = props.tocando !== undefined ? props.tocando : ctx.tocando;
    const onAlternarPlay = props.onAlternarPlay ?? ctx.alternarPlay;
    const onProxima = props.onProxima ?? ctx.proximaMusica;
    const onAnterior = props.onAnterior ?? ctx.anteriorMusica;

    const audioRef = useRef<HTMLAudioElement | null>(null);

    const [urlAudio, setUrlAudio] = useState<string | null>(null);
    const [buscandoAudio, setBuscandoAudio] = useState(false);
    const [tempoAtual, setTempoAtual] = useState(0);
    const [duracaoAudio, setDuracaoAudio] = useState(0);
    const volume = ctx.volume ?? 0.8;

    useEffect(() => {
        let cancelado = false;

        async function carregarAudio() {
            if (!musica) {
                setUrlAudio(null);
                return;
            }

            setTempoAtual(0);
            setDuracaoAudio(0);
            ctx.atualizarProgresso?.(0, 0);

            if (musica.urlAudio) {
                setUrlAudio(musica.urlAudio);
                setBuscandoAudio(false);
                return;
            }

            setBuscandoAudio(true);
            const preview = await buscarAudioPreview(musica.titulo, musica.artista);

            if (!cancelado) {
                setUrlAudio(preview);
                setBuscandoAudio(false);
            }
        }

        carregarAudio();

        return () => {
            cancelado = true;
        };
    }, [musica?.idMusica, musica?.urlAudio]);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio || !urlAudio) return;

        if (tocando) {
            audio.play().catch(() => {});
        } else {
            audio.pause();
        }
    }, [tocando, urlAudio]);

    useEffect(() => {
        if (audioRef.current) {
            audioRef.current.volume = volume;
        }
    }, [volume]);

    useEffect(() => {
        if (ctx.tempoSeekSolicitado !== null && audioRef.current) {
            audioRef.current.currentTime = ctx.tempoSeekSolicitado;
            setTempoAtual(ctx.tempoSeekSolicitado);
            ctx.limparSeekSolicitado?.();
        }
    }, [ctx.tempoSeekSolicitado]);

    function handleSeek(e: ChangeEvent<HTMLInputElement>) {
        const novoTempo = Number(e.target.value);
        setTempoAtual(novoTempo);
        ctx.atualizarProgresso?.(novoTempo, duracaoAudio);
        if (audioRef.current) {
            audioRef.current.currentTime = novoTempo;
        }
    }

    function formatarTempo(segundos: number): string {
        if (!segundos || Number.isNaN(segundos)) return "00:00";
        const min = Math.floor(segundos / 60);
        const seg = Math.floor(segundos % 60);
        return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
    }

    function handleAbrirExpandido() {
        if (musica && ctx.abrirLetra) {
            ctx.abrirLetra(musica);
        }
    }

    if (!musica) return null;

    const progressoPercent = duracaoAudio > 0 ? (tempoAtual / duracaoAudio) * 100 : 0;

    return (
        <footer className="player-bar">
            <audio
                ref={audioRef}
                src={urlAudio ?? undefined}
                onTimeUpdate={(e) => {
                    const tempo = e.currentTarget.currentTime;
                    setTempoAtual(tempo);
                    ctx.atualizarProgresso?.(tempo, duracaoAudio);
                }}
                onLoadedMetadata={(e) => {
                    const dur = e.currentTarget.duration;
                    setDuracaoAudio(dur);
                    ctx.atualizarProgresso?.(tempoAtual, dur);
                }}
                onEnded={(e) => {
                    if (ctx.repetir) {
                        e.currentTarget.currentTime = 0;
                        e.currentTarget.play().catch(() => {});
                        return;
                    }

                    if (onProxima) {
                        onProxima();
                    } else if (tocando) {
                        onAlternarPlay();
                    }
                }}
            />

            {/* Linha fina de progresso no topo da barra (estilo mini-player Spotify mobile) */}
            <div className="player-mini-progress-track">
                <div
                    className="player-mini-progress-fill"
                    style={{ width: `${Math.min(progressoPercent, 100)}%` }}
                />
            </div>

            {/* Área clicável da música para expandir */}
            <div
                className="player-info"
                onClick={handleAbrirExpandido}
                role="button"
                tabIndex={0}
                title="Abrir player em tela cheia e letra"
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") handleAbrirExpandido();
                }}
            >
                <div className="player-capa-wrapper">
                    <img src={musica.imagemCapa || ""} alt={musica.titulo} />
                    <span className="player-expand-badge" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="18 15 12 9 6 15" />
                        </svg>
                    </span>
                </div>
                <div className="player-texto">
                    <strong>{musica.titulo}</strong>
                    <span>{musica.artista}</span>
                </div>
            </div>

            <div className="player-controles">
                <div className="player-botoes">
                    {onAnterior && (
                        <button
                            type="button"
                            className="btn-player-icon btn-hide-mobile"
                            onClick={onAnterior}
                            title="Anterior"
                        >
                            <IconPrev size={18} />
                        </button>
                    )}

                    <button
                        type="button"
                        className="btn-play-principal"
                        disabled={buscandoAudio || !urlAudio}
                        onClick={onAlternarPlay}
                        title={tocando ? "Pausar" : "Tocar"}
                    >
                        {buscandoAudio ? (
                            <span className="player-loading-dot">•••</span>
                        ) : tocando ? (
                            <IconPause size={18} />
                        ) : (
                            <IconPlay size={18} />
                        )}
                    </button>

                    {onProxima && (
                        <button
                            type="button"
                            className="btn-player-icon btn-hide-mobile"
                            onClick={onProxima}
                            title="Próxima"
                        >
                            <IconNext size={18} />
                        </button>
                    )}
                </div>

                <div className="player-progresso">
                    <span>{formatarTempo(tempoAtual)}</span>
                    <input
                        type="range"
                        min={0}
                        max={duracaoAudio || 30}
                        step={0.1}
                        value={tempoAtual}
                        disabled={!urlAudio}
                        onChange={handleSeek}
                    />
                    <span>
                        {urlAudio
                            ? formatarTempo(duracaoAudio || 30)
                            : "Indisponível"}
                    </span>
                </div>
            </div>

            <div className="player-volume">
                <button
                    type="button"
                    className="btn-player-icon"
                    onClick={handleAbrirExpandido}
                    title="Abrir letra e player expandido"
                >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="15 3 21 3 21 9" />
                        <polyline points="9 21 3 21 3 15" />
                        <line x1="21" y1="3" x2="14" y2="10" />
                        <line x1="3" y1="21" x2="10" y2="14" />
                    </svg>
                </button>
                <IconVolume size={16} />
                <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={volume}
                    onChange={(e) => ctx.alterarVolume?.(Number(e.target.value))}
                />
            </div>
        </footer>
    );
}