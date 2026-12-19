'use strict'

// Cuando CLICK en .Slider-card--pink LE TOGGLE Slider--flipped
// Cuando CLICK en .Slider-card--blue LE TOGGLE Slider--flipped

// TODOS .Slider-img LE REMOVE isVisible
// TODOS .Slider-h3 LE REMOVE isVisible
// .Slider-img con INDEX foto LE ADD isVisible
// .Slider-h3 con INDEX foto LE ADD isVisible

// Cuando CLICK en .Slider-next
// Al evento CLICK LE STOP PROPAGATION
// FOTO hace ++
//Cuando hago CLICK en .Slider-previous
//Al evento CLICK LE STOP PROPAGATION
//FOTO hace --

let foto = 0

const slider = document.querySelector(`.Slider`)
const button = document.querySelector(`.Slider-card--pink`)
const blueCard = document.querySelector(`.Slider-card--blue`)

const sliderNext = document.querySelector(`.Slider-next`)
const sliderPrevious = document.querySelector(`.Slider-previous`)

const sliderImg = document.querySelectorAll(`.Slider-img`)
const sliderTitles = document.querySelectorAll(`.Slider-h3`)

const heroModel = document.querySelectorAll(`.Hero-model`)


const mostrarFoto = () => {
    sliderImg.forEach((_, i) => {
        sliderImg[i].classList.remove(`isVisible`)
        sliderTitles[i].classList.remove(`isVisible`)
    })

    sliderImg[foto].classList.add(`isVisible`)
    sliderTitles[foto].classList.add(`isVisible`)
}
 mostrarFoto()

button.addEventListener(`click`, (e) => {
    slider.classList.toggle(`Slider--flipped`)
})

blueCard.addEventListener(`click`, (e) => {
    slider.classList.toggle(`Slider--flipped`)
})


sliderNext.addEventListener(`click`, (e) => {
    e.stopPropagation()
    foto++

    if (foto > 3) {
        foto = 0
    }

    mostrarFoto()
})


sliderPrevious.addEventListener(`click`, (e) => {
    e.stopPropagation()
    foto--

    if (foto < 0) {
        foto = 3
    }

    mostrarFoto()
})

