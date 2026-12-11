import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { cadastrarUsuario } from "../../api/usuario";
import bgCadastro from "../../assets/bg-cadastro.avif";
import logoGrooveBox from "../../assets/logo-grooveBox-tema.svg";
import "./Cadastro.css";

export default function Cadastro() {
    const navigate = useNavigate();

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setErro("");
        setSucesso("");

        try {
            setCarregando(true);
            await cadastrarUsuario({
                nome,
                email,
                senha
            });
            setSucesso("Conta criada com sucesso! Redirecionando...");
            setTimeout(() => {
                navigate("/");
            }, 1400);
        } catch (err: any) {
            setErro(err.response?.data?.mensagem || "Erro ao realizar cadastro.");
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="cadastro-container">
            <div
                className="auth-bg-image"
                style={{ backgroundImage: `url(${bgCadastro})` }}
            />
            <div className="auth-bg-overlay" />
            <div className="auth-glow auth-glow-1" />
            <div className="auth-glow auth-glow-2" />

            <form className="cadastro-card glass-panel" onSubmit={handleSubmit}>
                <div className="auth-brand">
                    <img src={logoGrooveBox} alt="GrooveBox" className="auth-logo" />
                    <p className="auth-subtitulo">Crie sua conta gratuita e monte suas playlists</p>
                </div>

                {erro && <p className="erro-msg">{erro}</p>}
                {sucesso && <p className="sucesso-msg">{sucesso}</p>}

                <label>
                    Nome
                    <input
                        type="text"
                        placeholder="Seu nome"
                        required
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                    />
                </label>

                <label>
                    E-mail
                    <input
                        type="email"
                        placeholder="seu@email.com"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </label>

                <label>
                    Senha
                    <input
                        type="password"
                        placeholder="Mínimo de 6 caracteres"
                        required
                        minLength={6}
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                    />
                </label>

                <button type="submit" className="btn-primario" disabled={carregando || Boolean(sucesso)}>
                    {carregando ? "Cadastrando..." : "Cadastrar"}
                </button>

                <p className="auth-rodape">
                    Já tem conta? <Link to="/">Entrar</Link>
                </p>
            </form>
        </div>
    );
}