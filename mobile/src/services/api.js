// Adresse du backend Go
const API_URL = "http://192.168.1.30:8080";

// fonction générique qui sert de base pour les autres appels
async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }, 
        ...options
    });

    const data = await response.json();

    if (!response.ok) {
        const error = new Error(data.message || "Une erreur est survenue");
        error.status = response.status;
        throw error;
    }

    return data
}

// Connexion
export async function connexion(pseudo) {
    return apiRequest("/api/connexion", {
        method: "POST",
        body: JSON.stringify({
            pseudo: pseudo
        })
    })
}

// Inscription
export async function inscription(pseudo) {
    return apiRequest("/api/inscription", {
        method: "POST",
        body: JSON.stringify({
            pseudo: pseudo
        })
    })
}

// Score total
export async function scoreTotal(idParam) {
    return apiRequest(
        `/api/scoretotal?id_sauvegarde=${encodeURIComponent(idParam)}`
    );
}

// Afficher Thèmes
export async function afficherTheme(idParam) {
    return apiRequest(
        `/api/affichertheme?id_sauvegarde=${encodeURIComponent(idParam)}`
    );
}

// Score du thème
export async function scoreTheme(idParam, idThemeParam) {
    return apiRequest(
        `/api/scoretheme?id_sauvegarde=${encodeURIComponent(idParam)}&id_theme=${encodeURIComponent(idThemeParam)}`
    );
}

// Afficher question
export async function afficherQuestion(idParam, idThemeParam) {
    return apiRequest(
        `/api/afficherquestion?id_sauvegarde=${encodeURIComponent(idParam)}&id_theme=${encodeURIComponent(idThemeParam)}`
    );
}

// Vérifier réponse
export async function verifierQuestion(idSauvegarde, idTheme, choixReponse) {
    return apiRequest(
        `/api/verifierquestion?id_sauvegarde=${encodeURIComponent(idSauvegarde)}&id_theme=${encodeURIComponent(idTheme)}`,
        {
            method: "PUT",
            body: JSON.stringify({
                choix_reponse: choixReponse
            })
        }
    );
}

// Vérifier réponse
export async function recommencerTheme(idSauvegarde, idTheme) {
    return apiRequest("/api/recommencertheme", {
        method: "PUT",
        body: JSON.stringify({
            id_sauvegarde: Number(idSauvegarde),
            id_theme: Number(idTheme)
        })
    });
}


// URL du PDF des résultats (le fichier est renvoyé par l'endpoint en binaire).
export async function exportPDF(idParam, idThemeParam) {
    return `${API_URL}/api/exportpdf?id_sauvegarde=${encodeURIComponent(idParam)}&id_theme=${encodeURIComponent(idThemeParam)}`;
}
