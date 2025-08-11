/**
 *
 * @param {string} uri
 * @param {string} method
 * @param {Object} options
 */
export async function fetchJSON (uri, options = {}) {
    const headers = {
        "accept" : "application/json",
        "Content-Type" : "application/json",
    }

    const response = await fetch(uri, {...options, headers})
    if (response.ok) return await response.json()
    else throw new Error("Erreur serveur")
}