import { cloneTemplate } from "../Functions/custom-functions.js"
import { fetchJSON } from "../Services/api.js"


/**
 * @typedef {Object} Comment
 * @property {string} name
 * @property {string} email
 * @property {string} body
 */
export class FetchForm {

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


    constructor (element) {
        this.#element = element
        this.#endpoint = this.#element.dataset.endpoint
        this.#template = this.#element.dataset.template
        this.#target = document.querySelector(this.#element.dataset.target)
        this.#elements = JSON.parse(this.#element.dataset.elements)

        this.#element.addEventListener('submit', async (e) => {
            e.preventDefault()
            await this.#onSubmit(e.currentTarget)
        })
    }


    /**
     * 
     * @param {SubmitEvent} form
     */
    async #onSubmit (form) {

        const formBtn = form.querySelector('button:first-child')
        formBtn.setAttribute('disabled', '')

        const data = new FormData(form)
        const commentName = data.get('name').toString().trim()
        const commentEmail = data.get('email').toString().trim()
        const commentBody = data.get('body').toString().trim()

        try {
            if (commentName !== "" && commentEmail !== "" && commentBody !== "") {
                const comment = await fetchJSON(this.#endpoint, {
                    method :"POST",
                    body : JSON.stringify(Object.fromEntries(data))
                })
                const commentHTML = cloneTemplate(this.#template).firstElementChild
                for (const [key,selector] of Object.entries(this.#elements)) {
                    commentHTML.querySelector(selector).innerText = comment[key]
                }
                this.#target.prepend(commentHTML)
                form.reset()

                const alertSuccess = cloneTemplate('alert-success').firstElementChild
                alertSuccess.querySelector('span:first-child').innerText = "Commentaire ajouté avec succès."
                this.#element.insertAdjacentElement(
                    'beforebegin', alertSuccess
                )
                alertSuccess.querySelector('.close-btn').addEventListener('click', (e) => {
                    e.preventDefault()
                    alertSuccess.dispatchEvent(new CustomEvent('close'))
                })
                alertSuccess.addEventListener('close', (e) => {
                    alertSuccess.remove()
                    formBtn.removeAttribute('disabled')
                })

            }
            else {
                const alertError = cloneTemplate('alert-danger').firstElementChild
                alertError.querySelector('span:first-child').innerText = "Remplissez tous les champs !!!"
                this.#element.insertAdjacentElement(
                    'beforebegin', alertError
                )
                alertError.querySelector('.close-btn').addEventListener('click', (e) => {
                    e.preventDefault()
                    alertError.dispatchEvent(new CustomEvent('close'))
                })
                alertError.addEventListener('close', (e) => {
                    alertError.remove()
                    formBtn.removeAttribute('disabled')
                })
            }
        }
        catch (e) {
            console.log(e)
            const alertError = cloneTemplate('alert-danger').firstElementChild
            alertError.querySelector('span:first-child').innerText = "Une erreur s'est produite après soumission !!!"
            this.#element.insertAdjacentElement(
                'beforebegin', alertError
            )
            alertError.querySelector('.close-btn').addEventListener('click', (e) => {
                e.preventDefault()
                alertError.dispatchEvent(new CustomEvent('close'))
            })
            alertError.addEventListener('close', (e) => {
                alertError.remove()
                formBtn.removeAttribute('disabled')
            })
        }

    }

}