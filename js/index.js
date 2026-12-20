'use strict'


    // Código original reorganizado y optimizado con ayuda de IA.
    // Se han mejorado los handlers, los selectores y la estructura mediante una IIFE.

    ; (() => {

        const slider = document.querySelector(`.Slider`)

        if (!slider) return


        const button = slider.querySelector(`.Slider-card--pink`)
        const blueCard = slider.querySelector(`.Slider-card--blue`)

        const sliderNext = slider.querySelector(`.Slider-next`)
        const sliderPrevious = slider.querySelector(`.Slider-previous`)

        const sliderImg = slider.querySelectorAll(`.Slider-img`)
        const sliderTitles = slider.querySelectorAll(`.Slider-h3`)

        let foto = 0

        // TODOS .Slider-img LE REMOVE isVisible
        // TODOS .Slider-h3 LE REMOVE isVisible
        // .Slider-img con INDEX foto LE ADD isVisible
        // .Slider-h3 con INDEX foto LE ADD isVisible


        const mostrarFoto = () => {

            sliderImg.forEach((imagen) => {
                imagen.classList.remove(`isVisible`)
            })

            sliderTitles.forEach((titulo) => {
                titulo.classList.remove(`isVisible`)
            })

            sliderImg[foto].classList.add(`isVisible`)
            sliderTitles[foto].classList.add(`isVisible`)
        }

        // Cuando CLICK en .Slider-card--pink LE TOGGLE Slider--flipped
        // Cuando CLICK en .Slider-card--blue LE TOGGLE Slider--flipped


        const handleCardClick = () => {
            slider.classList.toggle(`Slider--flipped`)
        }
        // Cuando CLICK en .Slider-next
        // Al evento CLICK LE STOP PROPAGATION
        // FOTO hace ++

        const handleNextClick = (e) => {

            e.stopPropagation()

            foto++

            if (foto > sliderImg.length - 1) {
                foto = 0
            }

            mostrarFoto()
        }

        // Cuando hago CLICK en .Slider-previous
        // Al evento CLICK LE STOP PROPAGATION
        // FOTO hace --

        const handlePreviousClick = (e) => {

            e.stopPropagation()

            foto--

            if (foto < 0) {
                foto = sliderImg.length - 1
            }

            mostrarFoto()
        }

        // EVENTOS

        button.addEventListener(`click`, handleCardClick)
        blueCard.addEventListener(`click`, handleCardClick)

        sliderNext.addEventListener(`click`, handleNextClick)
        sliderPrevious.addEventListener(`click`, handlePreviousClick)

        // ESTADO INICIAL

        mostrarFoto()

    })()