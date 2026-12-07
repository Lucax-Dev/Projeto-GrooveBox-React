import { Link, useLocation, useNavigate } from "react-router-dom";
import logoGrooveBox from "../assets/logo-grooveBox-tema.svg";
import { encerrarSessao, obterUsuario } from "../services/sessaoService";
import { IconMenu } from "./Icons";
import "./Navbar.css";

interface NavbarProps {
    menuAberto?: boolean;
    onAlternarMenu?: () => void;
}

export default function Navbar({ menuAberto = true, onAlternarMenu }: NavbarProps) {
    const navigate = useNavigate();
    const location = useLocation();
    const usuario = obterUsuario();
    const ehAdmin = usuario?.tipoUsuario === "Admin";

    function handleSair() {
        encerrarSessao();
        navigate("/");
    }

    function classeLink(caminho: string) {
        return location.pathname === caminho ? "ativo" : "";
    }

    return (
        <header className="navbar">
            <div className="navbar-esquerda">
                {onAlternarMenu && (
                    <button
                        type="button"
                        className="btn-menu-toggle"
                        onClick={onAlternarMenu}
                        aria-expanded={menuAberto}
                        title={menuAberto ? "Ocultar menu" : "Mostrar menu"}
                    >
                        <IconMenu size={19} />
                    </button>
                )}

                <Link to="/home" className="navbar-logo" aria-label="GrooveBox Início">
                    <img src={logoGrooveBox} alt="GrooveBox" className="navbar-logo-img" />
                </Link>
            </div>

            <nav className="navbar-links">
                <Link to="/home" className={classeLink("/home")}>
                    Início
                </Link>

                {ehAdmin ? (
                    <>
                        <Link to="/generos" className={classeLink("/generos")}>
                            Gêneros
                        </Link>
                        <Link to="/usuarios" className={classeLink("/usuarios")}>
                            Gerenciar
                        </Link>
                    </>
                ) : (
                    <Link to="/favoritos" className={classeLink("/favoritos")}>
                        Favoritos
                    </Link>
                )}
            </nav>

            <div className="navbar-usuario">
                <Link to="/perfil" className={`navbar-perfil-link ${classeLink("/perfil")}`}>
                    <span className="navbar-avatar-inicial">
                        {(usuario?.nome || "U").charAt(0).toUpperCase()}
                    </span>
                    <span className="navbar-nome-usuario">
                        {usuario?.nome || (ehAdmin ? "Admin" : "Usuário")}
                    </span>
                </Link>
                <button type="button" className="btn-sair" onClick={handleSair}>
                    Sair
                </button>
            </div>
        </header>
    );
}