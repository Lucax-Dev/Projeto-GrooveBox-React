const cachePreviews = new Map<string, string | null>();

export async function buscarAudioPreview(
    titulo: string,
    artista: string
): Promise<string | null> {
    const chave = `${titulo.toLowerCase()}-${artista.toLowerCase()}`;

    if (cachePreviews.has(chave)) {
        return cachePreviews.get(chave) ?? null;
    }

    try {
        const termo = encodeURIComponent(`${titulo} ${artista}`);
        const resposta = await fetch(
            `https://itunes.apple.com/search?term=${termo}&media=music&entity=song&limit=1`
        );

        if (!resposta.ok) {
            return null;
        }

        const dados = await resposta.json();
        const previewUrl: string | null = dados.results?.[0]?.previewUrl ?? null;

        cachePreviews.set(chave, previewUrl);
        return previewUrl;
    } catch {
        return null;
    }
}