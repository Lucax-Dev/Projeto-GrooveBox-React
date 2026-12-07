import { useEffect, useState, type ReactNode } from "react";
import MenuLateral from "./MenuLateral";
import ModalLetra from "./ModalLetra";
import Navbar from "./Navbar";
import Player from "./Player";
import "./AppLayout.css";

export default function AppLayout({ children }: { children: ReactNode }) {
    const [ehMobile, setEhMobile] = useState(() => window.innerWidth <= 960);
    const [menuAberto, setMenuAberto] = useState(() => window.innerWidth > 960);

    useEffect(() => {
        function handleResize() {
            const mobile = window.innerWidth <= 960;
            setEhMobile((prevMobile) => {
                if (prevMobile !== mobile) {
                    setMenuAberto(!mobile);
                }
                return mobile;
            });
        }

        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    function alternarMenu() {
        setMenuAberto((prev) => !prev);
    }

    function fecharMenuMobile() {
        if (ehMobile) {
            setMenuAberto(false);
        }
    }

    return (
        <div className="app-shell">
            <Navbar
                menuAberto={menuAberto}
                onAlternarMenu={alternarMenu}
            />

            <div className="app-corpo">
                {menuAberto && (
                    <MenuLateral
                        abertaMobile={ehMobile}
                        onFecharMobile={fecharMenuMobile}
                    />
                )}

                <main className="app-conteudo">{children}</main>
            </div>

            <Player />
            <ModalLetra />
        </div>
    );
}