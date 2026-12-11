import { useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import { atualizarMusica, buscarMusicasPorGenero, buscarMusicasPorTermo, cadastrarMusica, excluirMusica, listarMusicas } from "../../api/musica";
import { listarGeneros } from "../../api/genero";
import { adicionarFavorito, listarMeusFavoritos, removerFavorito } from "../../api/usuario";
import searchIcon from "../../assets/search.svg";
import noMusicNoLife from "../../assets/no-music-no-life.jpg";
import {
    IconEdit,
    IconHeart,
    IconPause,
    IconPlay,
    IconPlus,
    IconSearch,
    IconTrash
} from "../../components/Icons";
import { usePlayer } from "../../contexts/PlayerContext";
import { obterUsuario } from "../../services/sessaoService";
import type { Genero } from "../../types/genero";
import type { DadosMusicaForm, Musica } from "../../types/musica";
import "./Home.css";

interface ToastNotificacao {
    texto: string;
    tipo: "sucesso" | "erro";
}

export default function Home() {
    const usuarioLogado = obterUsuario();
    const ehAdmin = usuarioLogado?.tipoUsuario === "Admin";
    const [searchParams, setSearchParams] = useSearchParams();

    const {
        musicaAtual,
        tocando,
        tempoAtual,
        duracaoAudio,
        definirFila,
        tocarMusica,
        atualizarMusicaNaFila,
        removerMusicaDaFila,
        abrirLetra
    } = usePlayer();

    const [musicas, setMusicas] = useState<Musica[]>([]);
    const [generos, setGeneros] = useState<Genero[]>([]);
    const [idsFavoritos, setIdsFavoritos] = useState<number[]>([]);

    const [generoSelecionado, setGeneroSelecionado] = useState<number | null>(null);
    const [termoBusca, setTermoBusca] = useState("");
    const [carregando, setCarregando] = useState(true);

    const [toast, setToast] = useState<ToastNotificacao | null>(null);

    const [modalFormAberto, setModalFormAberto] = useState(false);
    const [musicaEditando, setMusicaEditando] = useState<Musica | null>(null);
    const [titulo, setTitulo] = useState("");
    const [artista, setArtista] = useState("");
    const [album, setAlbum] = useState("");
    const [dataLancamento, setDataLancamento] = useState("");
    const [duracao, setDuracao] = useState("");
    const [letra, setLetra] = useState("");
    const [idsGenerosForm, setIdsGenerosForm] = useState<number[]>([]);
    const [arquivoCapa, setArquivoCapa] = useState<File | null>(null);
    const [arquivoAudio, setArquivoAudio] = useState<File | null>(null);
    const [removerAudio, setRemoverAudio] = useState(false);
    const [erroForm, setErroForm] = useState("");
    const [salvando, setSalvando] = useState(false);

    function exibirToast(texto: string, tipo: "sucesso" | "erro" = "sucesso") {
        setToast({ texto, tipo });
        setTimeout(() => {
            setToast((atual) => (atual?.texto === texto ? null : atual));
        }, 3500);
    }

    useEffect(() => {
        carregarDadosIniciais();
    }, []);

    useEffect(() => {
        if (ehAdmin && searchParams.get("novaMusica") === "1") {
            abrirModalNovaMusica();
            setSearchParams({}, { replace: true });
        }
    }, [ehAdmin, searchParams]);

    async function carregarDadosIniciais() {
        try {
            setCarregando(true);
            const [listaMusicas, listaGeneros] = await Promise.all([
                listarMusicas(),
                listarGeneros()
            ]);

            setMusicas(listaMusicas);
            setGeneros(listaGeneros);
            definirFila(listaMusicas);

            if (!ehAdmin) {
                const favoritos = await listarMeusFavoritos();
                setIdsFavoritos(favoritos.map((m) => m.idMusica));
            }
        } catch (error) {
            console.error("Erro ao carregar catálogo:", error);
            exibirToast("Não foi possível carregar o catálogo.", "erro");
        } finally {
            setCarregando(false);
        }
    }

    async function handleFiltrarGenero(idGenero: number | null) {
        setGeneroSelecionado(idGenero);
        setTermoBusca("");

        try {
            setCarregando(true);
            const lista =
                idGenero === null
                    ? await listarMusicas()
                    : await buscarMusicasPorGenero(idGenero);
            setMusicas(lista);
            definirFila(lista);
        } catch (error) {
            console.error("Erro ao filtrar por gênero:", error);
            exibirToast("Erro ao filtrar músicas por gênero.", "erro");
        } finally {
            setCarregando(false);
        }
    }

    async function handleBuscar(e: FormEvent) {
        e.preventDefault();
        setGeneroSelecionado(null);

        try {
            setCarregando(true);
            const lista = !termoBusca.trim()
                ? await listarMusicas()
                : await buscarMusicasPorTermo(termoBusca.trim());
            setMusicas(lista);
            definirFila(lista);
        } catch (error) {
            console.error("Erro ao buscar músicas:", error);
            exibirToast("Erro ao realizar a busca.", "erro");
        } finally {
            setCarregando(false);
        }
    }

    async function handleAlternarFavorito(idMusica: number) {
        const jaEhFavorito = idsFavoritos.includes(idMusica);

        try {
            if (jaEhFavorito) {
                await removerFavorito(idMusica);
                setIdsFavoritos((prev) => prev.filter((id) => id !== idMusica));
                exibirToast("Removida dos favoritos.");
            } else {
                await adicionarFavorito(idMusica);
                setIdsFavoritos((prev) => [...prev, idMusica]);
                exibirToast("Adicionada aos favoritos!");
            }
        } catch (error) {
            console.error("Erro ao atualizar favorito:", error);
            exibirToast("Erro ao atualizar favoritos.", "erro");
        }
    }

    function formatarDuracao(segundos: number): string {
        const min = Math.floor(segundos / 60);
        const seg = segundos % 60;
        return `${String(min).padStart(2, "0")}:${String(seg).padStart(2, "0")}`;
    }

    function abrirModalNovaMusica() {
        setMusicaEditando(null);
        setTitulo("");
        setArtista("");
        setAlbum("");
        setDataLancamento("");
        setDuracao("");
        setLetra("");
        setIdsGenerosForm([]);
        setArquivoCapa(null);
        setArquivoAudio(null);
        setRemoverAudio(false);
        setErroForm("");
        setModalFormAberto(true);
    }

    function abrirModalEditarMusica(musica: Musica) {
        setMusicaEditando(musica);
        setTitulo(musica.titulo);
        setArtista(musica.artista);
        setAlbum(musica.album ?? "");
        setDataLancamento(musica.dataLancamento);
        setDuracao(String(musica.duracao));
        setLetra(musica.letra);
        setIdsGenerosForm(musica.generos.map((g) => g.idGenero));
        setArquivoCapa(null);
        setArquivoAudio(null);
        setRemoverAudio(false);
        setErroForm("");
        setModalFormAberto(true);
    }

    function alternarGeneroForm(idGenero: number) {
        setIdsGenerosForm((prev) =>
            prev.includes(idGenero)
                ? prev.filter((id) => id !== idGenero)
                : [...prev, idGenero]
        );
    }

    async function handleSalvarMusica(e: FormEvent) {
        e.preventDefault();
        setErroForm("");

        if (idsGenerosForm.length === 0) {
            setErroForm("Selecione pelo menos um gênero.");
            return;
        }

        const dados: DadosMusicaForm = {
            titulo,
            artista,
            album,
            dataLancamento,
            duracao: Number(duracao),
            letra,
            idsGeneros: idsGenerosForm,
            imagemCapa: arquivoCapa,
            arquivoAudio,
            removerAudio
        };

        try {
            setSalvando(true);
            if (musicaEditando) {
                const atualizada = await atualizarMusica(musicaEditando.idMusica, dados);
                atualizarMusicaNaFila(atualizada);
                exibirToast(`"${atualizada.titulo}" atualizada com sucesso!`);
            } else {
                const criada = await cadastrarMusica(dados);
                exibirToast(`"${criada.titulo}" adicionada ao catálogo!`);
            }
            setModalFormAberto(false);
            await carregarDadosIniciais();
        } catch (err: any) {
            setErroForm(err.response?.data?.mensagem || "Erro ao salvar música.");
        } finally {
            setSalvando(false);
        }
    }

    async function handleExcluirMusica(musica: Musica) {
        const confirmou = window.confirm(`Deseja excluir "${musica.titulo}"?`);
        if (!confirmou) return;

        try {
            await excluirMusica(musica.idMusica);
            const restantes = musicas.filter((m) => m.idMusica !== musica.idMusica);
            setMusicas(restantes);
            removerMusicaDaFila(musica.idMusica);
            exibirToast(`"${musica.titulo}" excluída.`);
        } catch (err: any) {
            exibirToast(err.response?.data?.mensagem || "Erro ao excluir música.", "erro");
        }
    }

    const musicaDestaque = musicas[0] ?? null;

    return (
        <div className="home-container">
            {toast && (
                <div className={`toast-notificacao ${toast.tipo}`}>
                    {toast.texto}
                </div>
            )}

            {/* Banner Principal Unificado com imagem no-music-no-life.jpg */}
            <div
                className="home-hero-banner"
                style={{ backgroundImage: `url(${noMusicNoLife})` }}
            >
                <div className="home-hero-overlay" />
                <div className="home-hero-conteudo">
                    <div className="home-hero-textos">
                        <span className="home-hero-tag">
                            {ehAdmin ? "ADMINISTRAÇÃO" : "CATÁLOGO DE MÚSICAS"}
                        </span>
                        <h1>Catálogo de Músicas</h1>
                        <p>
                            {ehAdmin
                                ? `Gerencie as faixas cadastradas no sistema • ${musicas.length} faixas`
                                : `Explore as melhores batidas, artistas e gêneros • ${musicas.length} faixas`}
                        </p>
                    </div>

                    <div className="home-hero-acoes">
                        <form onSubmit={handleBuscar} className="busca-form">
                            <div className="busca-input-wrapper">
                                <img
                                    src={searchIcon}
                                    alt=""
                                    aria-hidden="true"
                                    className="busca-icone-svg"
                                />
                                <input
                                    type="text"
                                    placeholder="Buscar música, artista ou álbum..."
                                    value={termoBusca}
                                    onChange={(e) => setTermoBusca(e.target.value)}
                                />
                            </div>
                            <button type="submit" className="btn-primario">
                                Buscar
                            </button>
                        </form>

                        {ehAdmin && (
                            <button
                                type="button"
                                className="btn-primario btn-adicionar-musica"
                                onClick={abrirModalNovaMusica}
                            >
                                <IconPlus size={17} />
                                <span>Nova Música</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Banner Destaques (Visão Usuário Comum - aparece abaixo do hero se houver destaque) */}
            {!ehAdmin && musicaDestaque && (
                <section className="banner-destaque glass-panel">
                    <div
                        className="banner-destaque-bg"
                        style={{
                            backgroundImage: `url(${musicaDestaque.imagemCapa || ""})`
                        }}
                    />
                    <img
                        src={musicaDestaque.imagemCapa || ""}
                        alt={musicaDestaque.titulo}
                        className="banner-destaque-capa"
                        onClick={() => abrirLetra(musicaDestaque)}
                    />
                    <div className="banner-destaque-info">
                        <span className="banner-tag">Destaque do Catálogo</span>
                        <h2>{musicaDestaque.titulo}</h2>
                        <p>
                            {musicaDestaque.artista}
                            {musicaDestaque.album ? ` • ${musicaDestaque.album}` : ""}
                            {musicaDestaque.dataLancamento
                                ? ` • ${musicaDestaque.dataLancamento.slice(0, 4)}`
                                : ""}
                        </p>

                        <div className="banner-generos">
                            {musicaDestaque.generos.map((g) => (
                                <span key={g.idGenero}>{g.nome}</span>
                            ))}
                        </div>

                        <div className="banner-acoes">
                            <button
                                type="button"
                                className="btn-primario"
                                onClick={() => tocarMusica(musicaDestaque, musicas)}
                            >
                                {musicaAtual?.idMusica === musicaDestaque.idMusica && tocando ? (
                                    <>
                                        <IconPause size={16} />
                                        <span>Pausar</span>
                                    </>
                                ) : (
                                    <>
                                        <IconPlay size={16} />
                                        <span>Ouvir Agora</span>
                                    </>
                                )}
                            </button>
                            <button
                                type="button"
                                className="btn-banner-secundario"
                                onClick={() => abrirLetra(musicaDestaque)}
                            >
                                Ver letra
                            </button>
                        </div>
                    </div>
                </section>
            )}

            {/* Pílulas de Filtro por Gênero */}
            <div className="filtros-generos">
                <button
                    type="button"
                    className={generoSelecionado === null ? "ativo" : ""}
                    onClick={() => handleFiltrarGenero(null)}
                >
                    Todos
                </button>
                {generos.map((genero) => (
                    <button
                        key={genero.idGenero}
                        type="button"
                        className={generoSelecionado === genero.idGenero ? "ativo" : ""}
                        onClick={() => handleFiltrarGenero(genero.idGenero)}
                    >
                        {genero.nome}
                    </button>
                ))}
            </div>

            {/* Grid de Cards de Músicas */}
            {carregando ? (
                <div className="estado-vazio">Carregando músicas...</div>
            ) : musicas.length === 0 ? (
                <div className="estado-vazio">Nenhuma música encontrada.</div>
            ) : (
                <div className="musicas-grid">
                    {musicas.map((musica) => {
                        const favorita = idsFavoritos.includes(musica.idMusica);
                        const estaAtiva = musicaAtual?.idMusica === musica.idMusica;

                        return (
                            <div
                                key={musica.idMusica}
                                className={`musica-card ${estaAtiva ? "tocando-agora" : ""}`}
                            >
                                <div
                                    className="musica-capa-wrapper"
                                    onClick={() => abrirLetra(musica)}
                                >
                                    <img
                                        src={musica.imagemCapa || ""}
                                        alt={musica.titulo}
                                    />
                                    <button
                                        type="button"
                                        className="musica-play-flutuante"
                                        title={estaAtiva && tocando ? "Pausar" : "Tocar"}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            tocarMusica(musica, musicas);
                                        }}
                                    >
                                        {estaAtiva && tocando ? (
                                            <IconPause size={18} />
                                        ) : (
                                            <IconPlay size={18} />
                                        )}
                                    </button>
                                </div>

                                <div className="musica-card-corpo">
                                    <h3 onClick={() => abrirLetra(musica)}>
                                        {musica.titulo}
                                    </h3>
                                    <p className="musica-artista">{musica.artista}</p>

                                    <div className="musica-generos">
                                        {musica.generos.map((g) => (
                                            <span key={g.idGenero}>{g.nome}</span>
                                        ))}
                                        {musica.urlAudio && (
                                            <span className="badge-mp3">MP3</span>
                                        )}
                                    </div>

                                    <div className="musica-rodape">
                                        <span>
                                            {estaAtiva && (tocando || tempoAtual > 0)
                                                ? `${formatarDuracao(Math.floor(tempoAtual))} / ${formatarDuracao(Math.floor(duracaoAudio || musica.duracao))}`
                                                : formatarDuracao(musica.duracao)}
                                        </span>

                                        {ehAdmin ? (
                                            <div className="musica-rodape-acoes">
                                                <button
                                                    type="button"
                                                    className="btn-icone"
                                                    title="Editar música"
                                                    onClick={() =>
                                                        abrirModalEditarMusica(musica)
                                                    }
                                                >
                                                    <IconEdit size={15} />
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn-icone perigo"
                                                    title="Excluir música"
                                                    onClick={() =>
                                                        handleExcluirMusica(musica)
                                                    }
                                                >
                                                    <IconTrash size={15} />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="musica-rodape-acoes">
                                                <button
                                                    type="button"
                                                    className={`btn-icone ${favorita ? "favorito-ativo" : ""}`}
                                                    title={
                                                        favorita
                                                            ? "Remover dos favoritos"
                                                            : "Adicionar aos favoritos"
                                                    }
                                                    onClick={() =>
                                                        handleAlternarFavorito(musica.idMusica)
                                                    }
                                                >
                                                    <IconHeart size={16} filled={favorita} />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal Adicionar / Editar Música (Admin) */}
            {ehAdmin && modalFormAberto && (
                <div className="modal-overlay" onClick={() => setModalFormAberto(false)}>
                    <form
                        className="modal-musica-form glass-panel"
                        onSubmit={handleSalvarMusica}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-form-header">
                            <h2>
                                {musicaEditando ? "Editar Música" : "Adicionar Música"}
                            </h2>
                            <p>Preencha os dados da faixa para o catálogo</p>
                        </div>

                        {erroForm && <p className="erro-msg">{erroForm}</p>}

                        <div className="modal-form-grid">
                            <label>
                                Título
                                <input
                                    type="text"
                                    required
                                    value={titulo}
                                    onChange={(e) => setTitulo(e.target.value)}
                                />
                            </label>

                            <label>
                                Artista
                                <input
                                    type="text"
                                    required
                                    value={artista}
                                    onChange={(e) => setArtista(e.target.value)}
                                />
                            </label>

                            <label>
                                Álbum
                                <input
                                    type="text"
                                    value={album}
                                    onChange={(e) => setAlbum(e.target.value)}
                                />
                            </label>

                            <label>
                                Lançamento
                                <input
                                    type="date"
                                    required
                                    value={dataLancamento}
                                    onChange={(e) => setDataLancamento(e.target.value)}
                                />
                            </label>

                            <label>
                                Duração (segundos)
                                <input
                                    type="number"
                                    min={1}
                                    required
                                    value={duracao}
                                    onChange={(e) => setDuracao(e.target.value)}
                                />
                            </label>

                            <label>
                                Imagem da Capa
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) =>
                                        setArquivoCapa(e.target.files?.[0] ?? null)
                                    }
                                />
                            </label>
                        </div>

                        <label>
                            Arquivo de Áudio (MP3 - opcional)
                            <input
                                type="file"
                                accept="audio/*"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] ?? null;
                                    setArquivoAudio(file);
                                    if (file) setRemoverAudio(false);
                                }}
                            />
                        </label>

                        {musicaEditando?.urlAudio && !arquivoAudio && (
                            <label className="checkbox-remover-audio">
                                <input
                                    type="checkbox"
                                    checked={removerAudio}
                                    onChange={(e) => setRemoverAudio(e.target.checked)}
                                />
                                Remover áudio MP3 atual (voltar para prévia do iTunes)
                            </label>
                        )}

                        <div className="modal-form-generos">
                            <span>Gêneros</span>
                            <div className="modal-generos-lista">
                                {generos.map((g) => (
                                    <button
                                        key={g.idGenero}
                                        type="button"
                                        className={
                                            idsGenerosForm.includes(g.idGenero)
                                                ? "ativo"
                                                : ""
                                        }
                                        onClick={() => alternarGeneroForm(g.idGenero)}
                                    >
                                        {g.nome}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <label>
                            Letra
                            <textarea
                                rows={5}
                                required
                                value={letra}
                                onChange={(e) => setLetra(e.target.value)}
                            />
                        </label>

                        <div className="modal-form-acoes">
                            <button
                                type="button"
                                onClick={() => setModalFormAberto(false)}
                            >
                                Cancelar
                            </button>
                            <button
                                type="submit"
                                className="btn-primario"
                                disabled={salvando}
                            >
                                {salvando ? "Salvando..." : "Salvar"}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}