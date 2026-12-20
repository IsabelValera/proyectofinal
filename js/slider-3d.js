'use strict'

// Integracion de modelos 3D con ayuda de IA.

// CUANDO el slider esta abierto, GIRAR el modelo visible.
// CUANDO cambia la categoria, DETENER el modelo anterior.
// CUANDO se cierra el slider, DETENER la animacion.

;(() => {

    const slider = document.querySelector(`.Slider`)

    if (!slider) return

    const reducir = window.matchMedia(`(prefers-reduced-motion: reduce)`)

    const modelos = [
        {
            selector: `.Slider-img--brand`,
            archivo: `assets/models/cubo.glb`,
            motor: prepararMotorCubo,
            angulo: Math.PI / 4
        },
        {
            selector: `.Slider-img--editorial`,
            archivo: `assets/models/editorial-print.glb`,
            motor: prepararMotorRevista,
            angulo: -.46
        },
        {
            selector: `.Slider-img--digital`,
            archivo: `assets/models/digital-social.glb`,
            motor: prepararMotorCamara,
            angulo: -.42
        },
        {
            selector: `.Slider-img--web`,
            archivo: `assets/models/web-ux-ui.glb`,
            motor: prepararMotorRaton,
            angulo: 1.57,
            webgl: true
        }
    ]

    const iniciarModelo = async (modelo) => {

        const objeto = slider.querySelector(modelo.selector)

        if (!objeto) return

        const canvas = objeto.querySelector(`canvas`)
        const poster = objeto.querySelector(`img`)

        if (!canvas || !poster) return

        try {

            const ctx = modelo.webgl ? null : canvas.getContext(`2d`)

            if (!modelo.webgl && !ctx) return

            const respuesta = await fetch(modelo.archivo)

            if (!respuesta.ok) {
                throw Error(`Error al cargar ${modelo.archivo}`)
            }

            const buffer = await respuesta.arrayBuffer()
            const dibujar = await modelo.motor(buffer, canvas, ctx)

            let angulo = modelo.angulo
            let anterior = 0
            let frame = 0
            let enPantalla = false

            const ajustar = () => {

                const lado = canvas.clientWidth

                if (!lado) return

                if (!modelo.webgl) {
                    canvas.width = lado
                    canvas.height = lado
                }

                dibujar(angulo)
            }

            const puedeGirar = () => {

                return enPantalla &&
                    !document.hidden &&
                    !reducir.matches &&
                    slider.classList.contains(`Slider--flipped`) &&
                    objeto.classList.contains(`isVisible`)
            }

            const animar = (tiempo) => {

                frame = 0

                if (!puedeGirar()) {
                    anterior = 0
                    return
                }

                if (anterior !== 0) {
                    angulo += Math.min(tiempo - anterior, 100) * .0005
                }

                anterior = tiempo

                dibujar(angulo)

                frame = requestAnimationFrame(animar)
            }

            const detener = () => {

                cancelAnimationFrame(frame)

                frame = 0
                anterior = 0
            }

            const actualizar = () => {

                if (puedeGirar()) {

                    if (frame === 0) {
                        frame = requestAnimationFrame(animar)
                    }

                } else {

                    detener()
                }
            }

            const comprobarPantalla = (entradas) => {

                enPantalla = entradas[0].isIntersecting

                actualizar()
            }

            canvas.hidden = false

            ajustar()

            poster.hidden = true

            const tamano = new ResizeObserver(ajustar)

            tamano.observe(canvas)

            const clases = new MutationObserver(actualizar)

            clases.observe(slider, {
                attributes: true,
                attributeFilter: [`class`]
            })

            clases.observe(objeto, {
                attributes: true,
                attributeFilter: [`class`]
            })

            const pantalla = new IntersectionObserver(comprobarPantalla)

            pantalla.observe(slider)

            reducir.addEventListener(`change`, actualizar)

            document.addEventListener(`visibilitychange`, actualizar)

        } catch (error) {

            canvas.hidden = true
            poster.hidden = false

            console.warn(error)
        }
    }

    modelos.forEach(iniciarModelo)

})()