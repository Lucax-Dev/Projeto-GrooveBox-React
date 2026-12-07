import api from "./api";
import type { DadosMusicaForm, Musica } from "../types/musica";

function montarFormDataMusica(dados: DadosMusicaForm): FormData {
    const formData = new FormData();
    formData.append("Titulo", dados.titulo);
    formData.append("Artista", dados.artista);
    formData.append("Letra", dados.letra);

    if (dados.arquivoAudio) {
        formData.append("ArquivoAudio", dados.arquivoAudio);
    }

    if (dados.removerAudio) {
        formData.append("RemoverAudio", "true");
    }

    if (dados.album) {
        formData.append("Album", dados.album);
    }

    formData.append("DataLancamento", dados.dataLancamento);
    formData.append("Duracao", String(dados.duracao));

    dados.idsGeneros.forEach((idGenero) => {
        formData.append("IdsGeneros", String(idGenero));
    });

    if (dados.imagemCapa) {
        formData.append("ImagemCapa", dados.imagemCapa);
    }

    if (dados.arquivoAudio) {
        formData.append("ArquivoAudio", dados.arquivoAudio);
    }

    return formData;
}

export async function listarMusicas(): Promise<Musica[]> {
    const response = await api.get<Musica[]>("/Musica");
    return response.data;
}

export async function buscarMusicaPorId(id: number): Promise<Musica> {
    const response = await api.get<Musica>(`/Musica/${id}`);
    return response.data;
}

export async function buscarMusicasPorGenero(idGenero: number): Promise<Musica[]> {
    const response = await api.get<Musica[]>(`/Musica/genero/${idGenero}`);
    return response.data;
}

export async function buscarMusicasPorTermo(termo: string): Promise<Musica[]> {
    const response = await api.get<Musica[]>("/Musica/buscar", {
        params: { termo }
    });
    return response.data;
}

export async function cadastrarMusica(dados: DadosMusicaForm): Promise<Musica> {
    const formData = montarFormDataMusica(dados);
    const response = await api.post<Musica>("/Musica", formData);
    return response.data;
}

export async function atualizarMusica(id: number, dados: DadosMusicaForm): Promise<Musica> {
    const formData = montarFormDataMusica(dados);
    const response = await api.put<Musica>(`/Musica/${id}`, formData);
    return response.data;
}

export async function excluirMusica(id: number): Promise<void> {
    await api.delete(`/Musica/${id}`);
}