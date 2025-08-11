import { FetchForm } from "./Classes/FetchForm.js"
import { InfinitePagination } from "./Classes/InfinitePagination.js"


async function main () {

    document.querySelectorAll('.loader').forEach((element) => {
        new InfinitePagination(element)
    })

    new FetchForm(document.querySelector('.form'))

}

await main()


// Partie modale ---------------------------------------------------------------------


let modal = null

let previouslyElementFocused = null

const focusablesSelectors = "button, a, input, textarea"

let focusableElements = []


const openModal = (e) => {

    e.preventDefault()

    modal = document.querySelector(e.currentTarget.getAttribute('href'))

    focusableElements = Array.from(modal.querySelectorAll(focusablesSelectors))
    // focusableElements[0].focus()

    previouslyElementFocused = document.querySelector(':focus')

    modal.style.display = null
    modal.setAttribute('aria-modal', 'true')
    modal.removeAttribute('aria-hidden')
    modal.addEventListener('click', closeModal)
    modal.querySelector('.close-modal-btn').addEventListener('click', closeModal)
    modal.querySelector('.stop-propagation').addEventListener('click', stopPropagation)

}


const closeModal = (e) => {

    if (modal === null) return
    if (previouslyElementFocused !== null) previouslyElementFocused.focus()

    e.preventDefault()

    setTimeout(() => {
        modal.style.display = 'none'
    }, 1000)

    modal.setAttribute('aria-hidden', 'true')
    modal.removeAttribute('aria-modal')
    modal.removeEventListener('click', closeModal)
    modal.querySelector('.close-modal-btn').removeEventListener('click', closeModal)
    modal.querySelector('.stop-propagation').removeEventListener('click', stopPropagation)

    modal = null

}

const stopPropagation = (e) => e.stopPropagation()


const focusInModal = (e) => {

    let index = focusableElements.findIndex((f) => f === modal.querySelector(':focus'))

    if (e.shiftKey) index--
    else index++

    if (index < 0) index = focusableElements.length - 1
    if (index >= focusableElements.length) index = 0

    focusableElements[index].focus()

}


document.querySelectorAll('.open-modal').forEach((element) => {
    element.addEventListener('click', openModal)
})


window.addEventListener('keydown', (e) => {
    if (e.key === "Escape" || e.key === "Esc") closeModal(e)

    if (e.key === "Tab" && modal !== null) {
        e.preventDefault()
        focusInModal(e)
    }
})