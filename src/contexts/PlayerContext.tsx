import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { obterUsuario } from "../services/sessaoService";
import type { Musica } from "../types/musica";

export interface Playlist {
    id: string;
    nome: string;
    idsMusicas: number[];
}

interface PlayerContextData {
    musicaAtual: Musica | null;
    tocando: boolean;
    fila: Musica[];
    musicaModalLetra: Musica | null;
    playlists: Playlist[];
    tempoAtual: number;
    duracaoAudio: number;
    tempoSeekSolicitado: number | null;
    aleatorio: boolean;
    repetir: boolean;
    volume: number;
    definirFila: (musicas: Musica[]) => void;
    tocarMusica: (musica: Musica, novaFila?: Musica[]) => void;
    alternarPlay: () => void;
    proximaMusica: () => void;
    anteriorMusica: () => void;
    alternarAleatorio: () => void;
    alternarRepetir: () => void;
    alterarVolume: (novoVolume: number) => void;
    atualizarProgresso: (tempo: number, duracao: number) => void;
    solicitarSeek: (novoTempo: number) => void;
    limparSeekSolicitado: () => void;
    atualizarMusicaNaFila: (musicaAtualizada: Musica) => void;
    removerMusicaDaFila: (idMusica: number) => void;
    abrirLetra: (musica: Musica) => void;
    fecharLetra: () => void;
    criarPlaylist: (nome: string) => Playlist;
    excluirPlaylist: (idPlaylist: string) => void;
    adicionarMusicaPlaylist: (idPlaylist: string, idMusica: number) => void;
    removerMusicaPlaylist: (idPlaylist: string, idMusica: number) => void;
}

const PlayerContext = createContext<PlayerContextData>({} as PlayerContextData);

export function PlayerProvider({ children }: { children: ReactNode }) {
    const usuario = obterUsuario();
    const chaveStoragePlaylists = `groovebox_playlists_${usuario?.idUsuario ?? "anonimo"}`;

    const [musicaAtual, setMusicaAtual] = useState<Musica | null>(null);
    const [tocando, setTocando] = useState(false);
    const [fila, setFila] = useState<Musica[]>([]);
    const [musicaModalLetra, setMusicaModalLetra] = useState<Musica | null>(null);
    const [tempoAtual, setTempoAtual] = useState(0);
    const [duracaoAudio, setDuracaoAudio] = useState(0);
    const [tempoSeekSolicitado, setTempoSeekSolicitado] = useState<number | null>(null);
    const [aleatorio, setAleatorio] = useState(false);
    const [repetir, setRepetir] = useState(false);
    const [volume, setVolume] = useState(0.8);

    const [playlists, setPlaylists] = useState<Playlist[]>(() => {
        try {
            const salvo = localStorage.getItem(chaveStoragePlaylists);
            return salvo ? JSON.parse(salvo) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem(chaveStoragePlaylists, JSON.stringify(playlists));
        } catch {
            // Ignora erro de quota do localStorage
        }
    }, [playlists, chaveStoragePlaylists]);

    function definirFila(musicas: Musica[]) {
        setFila(musicas);
        if (!musicaAtual && musicas.length > 0) {
            setMusicaAtual(musicas[0]);
        }
    }

    function tocarMusica(musica: Musica, novaFila?: Musica[]) {
        if (novaFila) {
            setFila(novaFila);
        }

        if (musicaAtual?.idMusica === musica.idMusica) {
            setTocando((prev) => !prev);
        } else {
            setTempoAtual(0);
            setDuracaoAudio(0);
            setMusicaAtual(musica);
            setTocando(true);
        }
    }

    function alternarPlay() {
        if (!musicaAtual) return;
        setTocando((prev) => !prev);
    }

    function proximaMusica() {
        if (!musicaAtual || fila.length <= 1) return;
        const idx = fila.findIndex((m) => m.idMusica === musicaAtual.idMusica);
        if (idx === -1) return;

        let proximoIdx = (idx + 1) % fila.length;
        if (aleatorio) {
            do {
                proximoIdx = Math.floor(Math.random() * fila.length);
            } while (proximoIdx === idx);
        }

        const proxima = fila[proximoIdx];
        setTempoAtual(0);
        setDuracaoAudio(0);
        setMusicaAtual(proxima);
        setTocando(true);

        if (musicaModalLetra) {
            setMusicaModalLetra(proxima);
        }
    }

    function anteriorMusica() {
        if (!musicaAtual || fila.length <= 1) return;

        // Se já passou de 3 segundos, reinicia a faixa atual (igual ao Spotify)
        if (tempoAtual > 3) {
            solicitarSeek(0);
            return;
        }

        const idx = fila.findIndex((m) => m.idMusica === musicaAtual.idMusica);
        if (idx !== -1) {
            const anterior = fila[(idx - 1 + fila.length) % fila.length];
            setTempoAtual(0);
            setDuracaoAudio(0);
            setMusicaAtual(anterior);
            setTocando(true);

            if (musicaModalLetra) {
                setMusicaModalLetra(anterior);
            }
        }
    }

    function alternarAleatorio() {
        setAleatorio((prev) => !prev);
    }

    function alternarRepetir() {
        setRepetir((prev) => !prev);
    }

    function alterarVolume(novoVolume: number) {
        setVolume(Math.min(Math.max(novoVolume, 0), 1));
    }

    function atualizarProgresso(tempo: number, duracao: number) {
        setTempoAtual(tempo);
        if (duracao > 0) {
            setDuracaoAudio(duracao);
        }
    }

    function solicitarSeek(novoTempo: number) {
        setTempoAtual(novoTempo);
        setTempoSeekSolicitado(novoTempo);
    }

    function limparSeekSolicitado() {
        setTempoSeekSolicitado(null);
    }

    function atualizarMusicaNaFila(musicaAtualizada: Musica) {
        setFila((prev) =>
            prev.map((m) => (m.idMusica === musicaAtualizada.idMusica ? musicaAtualizada : m))
        );
        if (musicaAtual?.idMusica === musicaAtualizada.idMusica) {
            setMusicaAtual(musicaAtualizada);
        }
        if (musicaModalLetra?.idMusica === musicaAtualizada.idMusica) {
            setMusicaModalLetra(musicaAtualizada);
        }
    }

    function removerMusicaDaFila(idMusica: number) {
        const restante = fila.filter((m) => m.idMusica !== idMusica);
        setFila(restante);
        if (musicaAtual?.idMusica === idMusica) {
            setTocando(false);
            setTempoAtual(0);
            setDuracaoAudio(0);
            setMusicaAtual(restante[0] ?? null);
        }
        if (musicaModalLetra?.idMusica === idMusica) {
            setMusicaModalLetra(null);
        }
    }

    function abrirLetra(musica: Musica) {
        setMusicaModalLetra(musica);
    }

    function fecharLetra() {
        setMusicaModalLetra(null);
    }

    function criarPlaylist(nome: string): Playlist {
        const nova: Playlist = {
            id: String(Date.now()),
            nome: nome.trim(),
            idsMusicas: []
        };
        setPlaylists((prev) => [...prev, nova]);
        return nova;
    }

    function excluirPlaylist(idPlaylist: string) {
        setPlaylists((prev) => prev.filter((p) => p.id !== idPlaylist));
    }

    function adicionarMusicaPlaylist(idPlaylist: string, idMusica: number) {
        setPlaylists((prev) =>
            prev.map((p) =>
                p.id === idPlaylist && !p.idsMusicas.includes(idMusica)
                    ? { ...p, idsMusicas: [...p.idsMusicas, idMusica] }
                    : p
            )
        );
    }

    function removerMusicaPlaylist(idPlaylist: string, idMusica: number) {
        setPlaylists((prev) =>
            prev.map((p) =>
                p.id === idPlaylist
                    ? { ...p, idsMusicas: p.idsMusicas.filter((id) => id !== idMusica) }
                    : p
            )
        );
    }

    return (
        <PlayerContext.Provider
            value={{
                musicaAtual,
                tocando,
                fila,
                musicaModalLetra,
                playlists,
                tempoAtual,
                duracaoAudio,
                tempoSeekSolicitado,
                aleatorio,
                repetir,
                volume,
                definirFila,
                tocarMusica,
                alternarPlay,
                proximaMusica,
                anteriorMusica,
                alternarAleatorio,
                alternarRepetir,
                alterarVolume,
                atualizarProgresso,
                solicitarSeek,
                limparSeekSolicitado,
                atualizarMusicaNaFila,
                removerMusicaDaFila,
                abrirLetra,
                fecharLetra,
                criarPlaylist,
                excluirPlaylist,
                adicionarMusicaPlaylist,
                removerMusicaPlaylist
            }}
        >
            {children}
        </PlayerContext.Provider>
    );
}

export function usePlayer() {
    return useContext(PlayerContext);
}