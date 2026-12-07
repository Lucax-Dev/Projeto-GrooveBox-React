import api from "./api";
import type { DadosLogin, RespostaLogin } from "../types/auth";

export async function login(dados: DadosLogin): Promise<RespostaLogin> {
    const response = await api.post<RespostaLogin>("/Login", dados);
    return response.data;
}