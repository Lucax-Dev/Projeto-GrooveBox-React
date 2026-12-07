import type { Usuario } from "./usuario";

export interface DadosLogin {
    email: string;
    senha: string;
}

export interface RespostaLogin {
    token: string;
    usuario: Usuario;
}