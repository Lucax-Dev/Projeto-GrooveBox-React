export interface PlaylistLocal {
    id: string;
    nome: string;
    descricao: string;
    idsMusicas: string[];
    criadaEm: Date;
}

function obterChave(idUsuario: number): string{
    // return `playlist_${idUsuario}`;
    return `groovebox_playlists_${idUsuario}`;
}

export function listarPlaylists(idUsuario: number): PlaylistLocal[] {
    try {
        const bruto = localStorage.getItem(obterChave(idUsuario));
        return bruto ? JSON.parse(bruto) as PlaylistLocal : [];
    } catch {
        return [];
    }
}

function salvarPlaylists(idUsuario: number, playlists: PlaylistLocal[]){
    localStorage.setItem(obterChave(idUsuario), JSON.stringify(playlists));
}

export function criarPlaylist(
    idUsuario: number, 
    nome: string, 
    descricao: ""
): PlaylistLocal {
    const atual = listarPlaylistsLocal(idUsuario);
    const nova: PlaylistLocal = {
        id: crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
        nome: nome.trim(),
        descricao:  descricao.trim(),
        idsMusicas: [],
        criadaEm: new Date().toISOString()
    };
    const atualizada = [nova, ...atual];
    salvarPlaylistsLocal(idUsuario, atualizada);
    return atualizada;
}

export function adicionarMusicaPlaylistLocal(
    idUsuario: number,
    idPlaylist: string,
    idMusica: number
): PlaylistLocal[] {
    const atualizada = listarPlaylistsLocal(idUsuario).map(p => {
        if(p.id === idPlaylist) return p;
        if(p.idsMusicas.includes(idMusica)) return p;
        return { ...p, idsMusicas: [...p.idsMusicas, idMusica]};
});
salvarPlaylistsLocal(idUsuario, atualizada);
return atualizada;
}

export function removerMusicaPlaylistLocal(
    idUsuario: number,
    idPlaylist: string,
    idMusica: number
): PlaylistLocal[] {
    const atualizada = listarPlaylistsLocal(idUsuario).map((p) => {
        if (p.id !== idPlaylist) return p;
        return { ...p, idsMusicas: p.idsMusicas.filter((id) => id !== idMusica) };
    });
    salvarPlaylistsLocal(idUsuario, atualizada);
    return atualizada;
}