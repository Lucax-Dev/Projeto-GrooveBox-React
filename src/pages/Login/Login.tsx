import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { login } from "../../api/auth";
import bgLogin from "../../assets/bg-login.jpg";
import logoGrooveBox from "../../assets/logo-grooveBox-tema.svg";
import { salvarSessao } from "../../services/sessaoService";
import "./Login.css";

export default function Login() {
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [senha, setSenha] = useState("");
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(false);

    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setErro("");

        try {
            setCarregando(true);
            const resposta = await login({ email, senha });
            salvarSessao(resposta);
            navigate("/home");
        } catch (err: any) {
            setErro(err.response?.data?.mensagem || "E-mail ou senha inválidos.");
        } finally {
            setCarregando(false);
        }
    }

    return (
        <div className="login-container">
            <div
                className="auth-bg-image"
                style={{ backgroundImage: `url(${bgLogin})` }}
            />
            <div className="auth-bg-overlay" />
            <div className="auth-glow auth-glow-1" />
            <div className="auth-glow auth-glow-2" />

            <form className="login-card glass-panel" onSubmit={handleSubmit}>
                <div className="auth-brand">
                    <img src={logoGrooveBox} alt="GrooveBox" className="auth-logo" />
                    <p className="auth-subtitulo">Entre para ouvir suas faixas favoritas</p>
                </div>

                {erro && <p className="erro-msg">{erro}</p>}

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
                        placeholder="••••••••"
                        required
                        value={senha}
                        onChange={(e) => setSenha(e.target.value)}
                    />
                </label>

                <button type="submit" className="btn-primario" disabled={carregando}>
                    {carregando ? "Entrando..." : "Entrar"}
                </button>

                <p className="auth-rodape">
                    Não tem conta? <Link to="/cadastro">Cadastre-se</Link>
                </p>
            </form>
        </div>
    );
}