import api from "./api";
import type { Musica } from "../types/musica";
import type {
    DadosAtualizarUsuario,
    DadosCriarUsuario,
    Usuario
} from "../types/usuario";

export async function listarUsuarios(): Promise<Usuario[]> {
    const response = await api.get<Usuario[]>("/Usuario");
    return response.data;
}

export async function buscarUsuarioPorId(id: number): Promise<Usuario> {
    const response = await api.get<Usuario>(`/Usuario/${id}`);
    return response.data;
}

export async function cadastrarUsuario(dados: DadosCriarUsuario): Promise<Usuario> {
    const formData = new FormData();
    formData.append("Nome", dados.nome);
    formData.append("Email", dados.email);
    formData.append("Senha", dados.senha);

    if (dados.tipoUsuario) {
        formData.append("TipoUsuario", dados.tipoUsuario);
    }

    if (dados.fotoPerfil) {
        formData.append("FotoPerfil", dados.fotoPerfil);
    }

    const response = await api.post<Usuario>("/Usuario", formData);
    return response.data;
}

export async function atualizarUsuario(id: number, dados: DadosAtualizarUsuario): Promise<Usuario> {
    const formData = new FormData();
    formData.append("Nome", dados.nome);
    formData.append("Email", dados.email);

    if (dados.senha) {
        formData.append("Senha", dados.senha);
    }

    if (dados.tipoUsuario) {
        formData.append("TipoUsuario", dados.tipoUsuario);
    }

    if (dados.ativo !== undefined) {
        formData.append("Ativo", String(dados.ativo));
    }

    if (dados.fotoPerfil) {
        formData.append("FotoPerfil", dados.fotoPerfil);
    }

    const response = await api.put<Usuario>(`/Usuario/${id}`, formData);
    return response.data;
}

export async function excluirUsuario(id: number): Promise<void> {
    await api.delete(`/Usuario/${id}`);
}

// --- FAVORITOS (RN13) ---

export async function listarMeusFavoritos(): Promise<Musica[]> {
    const response = await api.get<Musica[]>("/Usuario/favoritos");
    return response.data;
}

export async function adicionarFavorito(idMusica: number): Promise<void> {
    await api.post(`/Usuario/favoritos/${idMusica}`);
}

export async function removerFavorito(idMusica: number): Promise<void> {
    await api.delete(`/Usuario/favoritos/${idMusica}`);
}