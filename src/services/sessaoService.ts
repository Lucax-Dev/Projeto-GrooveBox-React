import type { RespostaLogin } from "../types/auth";
import type { Usuario } from "../types/usuario";

export function salvarSessao(dados: RespostaLogin) {
    sessionStorage.setItem("token", dados.token);
    sessionStorage.setItem("usuario", JSON.stringify(dados.usuario));
}

export function obterToken() {
    return sessionStorage.getItem("token");
}

export function obterUsuario(): Usuario | null {
    const usuarioSalvo = sessionStorage.getItem("usuario");
    return usuarioSalvo ? (JSON.parse(usuarioSalvo) as Usuario) : null;
}

export function encerrarSessao() {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("usuario");
}

export function sessaoValida(): boolean {
    const token = obterToken();

    if (!token) {
        return false;
    }

    try {
        const payloadBase64 = token.split(".")[1];
        const payload = JSON.parse(atob(payloadBase64));

        if (!payload.exp) {
            return true;
        }

        return payload.exp * 1000 > Date.now();
    } catch {
        return false;
    }
}