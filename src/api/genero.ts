import api from "./api";
import type { DadosGenero, Genero } from "../types/genero";

export async function listarGeneros(): Promise<Genero[]> {
    const response = await api.get<Genero[]>("/Genero");
    return response.data;
}

export async function buscarGeneroPorId(id: number): Promise<Genero> {
    const response = await api.get<Genero>(`/Genero/${id}`);
    return response.data;
}

export async function cadastrarGenero(dados: DadosGenero): Promise<Genero> {
    const response = await api.post<Genero>("/Genero", dados);
    return response.data;
}

export async function atualizarGenero(id: number, dados: DadosGenero): Promise<Genero> {
    const response = await api.put<Genero>(`/Genero/${id}`, dados);
    return response.data;
}

export async function excluirGenero(id: number): Promise<void> {
    await api.delete(`/Genero/${id}`);
}