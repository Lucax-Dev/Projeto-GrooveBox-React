import type { Musica } from "./musica";

export interface Usuario {
    idUsuario: number;
    nome: string;
    email: string;
    tipoUsuario: "Admin" | "Usuario" | string;
    ativo: boolean;
    fotoPerfil?: string | null;
    favoritos?: Musica[];
}

export interface DadosCriarUsuario {
    nome: string;
    email: string;
    senha: string;
    tipoUsuario?: "Admin" | "Usuario";
    fotoPerfil?: File | null;
}

export interface DadosAtualizarUsuario {
    nome: string;
    email: string;
    senha?: string;
    tipoUsuario?: "Admin" | "Usuario";
    ativo?: boolean;
    fotoPerfil?: File | null;
}