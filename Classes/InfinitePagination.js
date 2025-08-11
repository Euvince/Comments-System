import { cloneTemplate } from "../Functions/custom-functions.js"
import { fetchJSON } from "../Services/api.js"


/**
 * @typedef {Object} Comment
 * @property {string} name
 * @property {string} email
 * @property {string} body
 */
export class InfinitePagination {

    /** @type {HTMLElement} */
    #element

    /** @type {string} */
    #endpoint

    /** @type {string} */
    #template

    /** @type {HTMLElement} */
    #target

    /** @type {Object} */
    #elements

    /** @type {IntersectionObserver} */
    #observer

    /** @type {number} */
    #ratio = 0

    /** @type {Object} */
    #options = {
        root : null,
        rootMargin : '0px',
        threshold : this.#ratio
    }

    /** @type {boolean} */
    #loading = false

    /** @type {number} */
    #page = 1

    constructor (element) {
        this.#element = element
        this.#endpoint = this.#element.dataset.endpoint
        this.#template = this.#element.dataset.template
        this.#target = document.querySelector(this.#element.dataset.target)
        this.#elements = JSON.parse(this.#element.dataset.elements)

        this.#observer = new IntersectionObserver(this.#handleIntersect/* , this.#options */)

        this.#observer.observe(this.#element)
    }


    /**
     *
     * @param {IntersectionObserverEntry} entries
     * @param {IntersectionObserver} observer
     */
    #handleIntersect = async (entries, observer) => {
        for (const entry of entries) {
            if (entry.isIntersecting) await this.#loadMoreComments()
        }
    }


    async #loadMoreComments () {

        if (this.#loading) return

        this.#loading = true

        try {
            let url = new URL(this.#endpoint)
            url.searchParams.set('_page', this.#page)
            const comments = await fetchJSON(url, {
                method :"GET"
            })

            for (const comment of comments) {
                const commentItemHTML = cloneTemplate(this.#template).firstElementChild
                for (const [key, selector] of Object.entries(this.#elements)) {
                    commentItemHTML.querySelector(selector).innerText = comment[key]
                }
                this.#target.append(commentItemHTML)
            }

            if (/* comments.length === 0 */ this.#page === 3) {
                this.#observer.disconnect
                this.#element.remove()
                return
            }

            this.#page++
            this.#loading = false
        }
        catch (e) {
            console.log(e)
            this.#element.style.display = 'none'
            const alertError = cloneTemplate('alert-danger').firstElementChild
            alertError.querySelector('span:first-child').innerText = "Une erreur est survenue"
            this.#target.append(alertError)
            alertError.querySelector('.close-btn').addEventListener('click', (e) => {
                e.preventDefault()
                alertError.remove()
                alertError.dispatchEvent(new CustomEvent('close'))
            })

            alertError.addEventListener('close', (e) => {
                e.preventDefault()
                this.#element.style.removeProperty('display')
                this.#loading = false
            })
        }
    }

}