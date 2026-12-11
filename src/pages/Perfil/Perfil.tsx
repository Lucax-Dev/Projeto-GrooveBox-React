import { useEffect, useRef, useState, type FormEvent } from "react";
import { atualizarUsuario, buscarUsuarioPorId } from "../../api/usuario";
import {
    obterToken,
    obterUsuario,
    salvarSessao
} from "../../services/sessaoService";
import "./Perfil.css";

export default function Perfil() {
    const usuarioSessao = obterUsuario();
    const inputFotoRef = useRef<HTMLInputElement | null>(null);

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
            <div className="perfil-page-header">
                <h1>Configurações da Conta</h1>
                <p>Gerencie suas informações pessoais, foto de exibição e credenciais de acesso</p>
            </div>

            <div className="perfil-grid">
                {/* Coluna Esquerda: Cartão de Identidade */}
                <aside className="perfil-identidade-card glass-panel">
                    <div className="perfil-capa-banner" />

                    <div className="perfil-identidade-corpo">
                        <div
                            className="perfil-avatar-wrapper"
                            onClick={() => inputFotoRef.current?.click()}
                            title="Clique para alterar foto de perfil"
                        >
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

                            <span className="perfil-avatar-edit-badge" aria-hidden="true">
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                    <circle cx="12" cy="13" r="4" />
                                </svg>
                            </span>
                        </div>

                        <h2>{nome || "Usuário"}</h2>
                        <span className="perfil-email-texto">{email}</span>

                        <div className="perfil-badges-row">
                            <span className="perfil-role-badge">
                                {usuarioSessao?.tipoUsuario || "Usuário"}
                            </span>
                            <span className="perfil-status-badge">Conta Ativa</span>
                        </div>

                        <button
                            type="button"
                            className="btn-trocar-foto"
                            onClick={() => inputFotoRef.current?.click()}
                        >
                            {novaFoto ? `Selecionada: ${novaFoto.name}` : "Alterar Foto de Perfil"}
                        </button>
                    </div>
                </aside>

                {/* Coluna Direita: Formulário de Edição */}
                <form className="perfil-form-card glass-panel" onSubmit={handleSubmit}>
                    <div className="perfil-secao-titulo">
                        <h3>Dados Pessoais & Segurança</h3>
                        <p>Mantenha seus dados atualizados no GrooveBox</p>
                    </div>

                    {mensagem && <p className="sucesso-msg">{mensagem}</p>}
                    {erro && <p className="erro-msg">{erro}</p>}

                    <div className="perfil-campos-grid">
                        <label>
                            Nome Completo
                            <input
                                type="text"
                                required
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                            />
                        </label>

                        <label>
                            E-mail de Acesso
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </label>
                    </div>

                    <label>
                        Nova Senha (deixe em branco para manter a atual)
                        <input
                            type="password"
                            placeholder="Mínimo de 6 caracteres"
                            minLength={6}
                            value={senha}
                            onChange={(e) => setSenha(e.target.value)}
                        />
                    </label>

                    <input
                        ref={inputFotoRef}
                        type="file"
                        accept="image/*"
                        className="input-arquivo-oculto"
                        onChange={(e) =>
                            setNovaFoto(e.target.files?.[0] ?? null)
                        }
                    />

                    <div className="perfil-form-acoes">
                        <button type="submit" className="btn-primario" disabled={salvando}>
                            {salvando ? "Salvando alterações..." : "Salvar Alterações"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}