import { useEffect, useState, type FormEvent } from "react";
import { atualizarUsuario, buscarUsuarioPorId } from "../../api/usuario";
import {
    obterToken,
    obterUsuario,
    salvarSessao
} from "../../services/sessaoService";
import "./Perfil.css";

export default function Perfil() {
    const usuarioSessao = obterUsuario();

    const [nome, setNome] = useState(usuarioSessao?.nome || "");
    const [email, setEmail] = useState(usuarioSessao?.email || "");
    const [senha, setSenha] = useState("");
    const [fotoAtual, setFotoAtual] = useState<string | null>(
        usuarioSessao?.fotoPerfil || null
    );
    const [novaFoto, setNovaFoto] = useState<File | null>(null);
    const [previewLocal, setPreviewLocal] = useState<string | null>(null);
    const [mensagem, setMensagem] = useState("");
    const [erro, setErro] = useState("");
    const [salvando, setSalvando] = useState(false);

    useEffect(() => {
        if (usuarioSessao?.idUsuario) {
            buscarUsuarioPorId(usuarioSessao.idUsuario)
                .then((dados) => {
                    setNome(dados.nome);
                    setEmail(dados.email);
                    setFotoAtual(dados.fotoPerfil || null);
                })
                .catch((err) => console.error("Erro ao buscar perfil:", err));
        }
    }, [usuarioSessao?.idUsuario]);

    useEffect(() => {
        if (!novaFoto) {
            setPreviewLocal(null);
            return;
        }
        const url = URL.createObjectURL(novaFoto);
        setPreviewLocal(url);
        return () => URL.revokeObjectURL(url);
    }, [novaFoto]);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        if (!usuarioSessao) return;

        setErro("");
        setMensagem("");

        try {
            setSalvando(true);
            const atualizado = await atualizarUsuario(usuarioSessao.idUsuario, {
                nome,
                email,
                senha: senha.trim() ? senha : undefined,
                fotoPerfil: novaFoto
            });

            const token = obterToken();
            if (token) {
                salvarSessao({ token, usuario: atualizado });
            }

            setFotoAtual(atualizado.fotoPerfil || null);
            setNovaFoto(null);
            setSenha("");
            setMensagem("Perfil atualizado com sucesso!");
        } catch (err: any) {
            setErro(err.response?.data?.mensagem || "Erro ao atualizar perfil.");
        } finally {
            setSalvando(false);
        }
    }

    const imagemExibida = previewLocal || fotoAtual;

    return (
        <div className="perfil-container">
            <form className="perfil-card glass-panel" onSubmit={handleSubmit}>
                <div className="perfil-header">
                    <div className="perfil-avatar-box">
                        {imagemExibida ? (
                            <img
                                src={imagemExibida}
                                alt={nome}
                                className="perfil-avatar-preview"
                            />
                        ) : (
                            <div className="perfil-avatar-fallback">
                                {(nome || "U").charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>

                    <span className="perfil-role-badge">
                        {usuarioSessao?.tipoUsuario || "Usuário"}
                    </span>
                    <h1>Meu Perfil</h1>
                    <p className="perfil-subtitulo">
                        Gerencie suas informações de acesso e foto
                    </p>
                </div>

                {mensagem && <p className="sucesso-msg">{mensagem}</p>}
                {erro && <p className="erro-msg">{erro}</p>}

                <label>
                    Nome
                    <input
                        type="text"
                        required
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                    />
                </label>

                <label>
                    E-mail
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </label>

                <label>
                    Nova Senha (deixe em branco para manter a atual)
                    <input
                        type="password"
                        placeholder="••••••••"
                        minLength={6}
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                    />
                </label>

                <label>
                    Foto de Perfil
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) =>
                            setNovaFoto(e.target.files?.[0] ?? null)
                        }
                    />
                </label>

                <button type="submit" className="btn-primario" disabled={salvando}>
                    {salvando ? "Salvando..." : "Salvar Alterações"}
                </button>
            </form>
        </div>
    );
}