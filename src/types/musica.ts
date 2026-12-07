import type { Genero } from "./genero";

export interface Musica {
    idMusica: number;
    titulo: string;
    artista: string;
    album?: string;
    dataLancamento: string;
    duracao: number;
    letra: string;
    imagemCapa?: string;
    urlAudio?: string | null;
    generos: Genero[];
}

export interface DadosMusicaForm {
    titulo: string;
    artista: string;
    letra: string;
    album?: string;
    dataLancamento: string;
    duracao: number;
    idsGeneros: number[];
    imagemCapa?: File | null;
    arquivoAudio?: File | null;
    removerAudio?: boolean;
}