import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "../components/AppLayout";
import { PlayerProvider } from "../contexts/PlayerContext";
import Cadastro from "../pages/Cadastro/Cadastro";
import Favoritos from "../pages/Favoritos/Favoritos";
import Generos from "../pages/Generos/Generos";
import Home from "../pages/Home/Home";
import Login from "../pages/Login/Login";
import Perfil from "../pages/Perfil/Perfil";
import Playlists from "../pages/Playlists/Playlists";
import Usuarios from "../pages/Usuarios/Usuarios";
import { obterUsuario, sessaoValida } from "../services/sessaoService";
import type { ReactNode } from "react";

interface RotaProtegidaProps {
    children: ReactNode;
    apenasAdmin?: boolean;
}

function RotaProtegida({ children, apenasAdmin = false }: RotaProtegidaProps) {
    if (!sessaoValida()) {
        return <Navigate to="/" replace />;
    }

    if (apenasAdmin) {
        const usuario = obterUsuario();
        if (usuario?.tipoUsuario !== "Admin") {
            return <Navigate to="/home" replace />;
        }
    }

    return <AppLayout>{children}</AppLayout>;
}

function RotaPublica({ children }: { children: ReactNode }) {
    if (sessaoValida()) {
        return <Navigate to="/home" replace />;
    }

    return <>{children}</>;
}

export default function AppRoutes() {
    return (
        <BrowserRouter>
            <PlayerProvider>
                <Routes>
                    {/* Rotas públicas */}
                    <Route path="/" element={<RotaPublica><Login /></RotaPublica>} />
                    <Route path="/cadastro" element={<RotaPublica><Cadastro /></RotaPublica>} />

                    {/* Rotas autenticadas com Menu Lateral + Player Global */}
                    <Route path="/home" element={<RotaProtegida><Home /></RotaProtegida>} />
                    <Route path="/favoritos" element={<RotaProtegida><Favoritos /></RotaProtegida>} />
                    <Route path="/playlists" element={<RotaProtegida><Playlists /></RotaProtegida>} />
                    <Route path="/perfil" element={<RotaProtegida><Perfil /></RotaProtegida>} />

                    {/* Rotas exclusivas Admin */}
                    <Route path="/generos" element={<RotaProtegida apenasAdmin><Generos /></RotaProtegida>} />
                    <Route path="/usuarios" element={<RotaProtegida apenasAdmin><Usuarios /></RotaProtegida>} />

                    <Route path="*" element={<Navigate to="/home" replace />} />
                </Routes>
            </PlayerProvider>
        </BrowserRouter>
    );
}