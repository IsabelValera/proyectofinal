// Cámara 3D integrada mediante Canvas con ayuda de IA.
// Reutilizamos prepararMotorCamara de INDEX.
// Rotación automática y resolución optimizada.

const workCamara = document.querySelector(`.Work-canvas--digital`)

const iniciarWorkCamara = async () => {

    const poster = document.querySelector(`.Work-image--digital .Work-poster`)
    const ctx = workCamara.getContext(`2d`)

    if (!ctx || !poster) return

    const respuesta = await fetch(`assets/models/digital-social.glb`)

    if (!respuesta.ok) {
        throw Error(`No se pudo cargar digital-social.glb`)
    }

    const buffer = await respuesta.arrayBuffer()
    const dibujar = await prepararMotorCamara(buffer, workCamara, ctx)

    const reducir = window.matchMedia(`(prefers-reduced-motion: reduce)`)

    let angulo = -0.42
    let anterior = 0
    let ultimoDibujo = 0
    let frame = 0
    let visible = false

    const ajustar = () => {

        const ancho = workCamara.clientWidth
        const escala = Math.min(window.devicePixelRatio || 1, 2)
        const lado = Math.min(Math.round(ancho * escala), 640)

        if (lado === 0) return

        if (workCamara.width !== lado || workCamara.height !== lado) {
            workCamara.width = lado
            workCamara.height = lado
        }

        dibujar(angulo)
    }

    const animar = (tiempo) => {

        frame = 0

        if (!visible || reducir.matches || document.hidden) {
            anterior = 0
            ultimoDibujo = 0
            return
        }

        if (anterior !== 0) {
            angulo += Math.min(tiempo - anterior, 100) * 0.0005
        }

        anterior = tiempo

        if (ultimoDibujo === 0 || tiempo - ultimoDibujo >= 1000 / 24) {
            dibujar(angulo)
            ultimoDibujo = tiempo
        }

        frame = requestAnimationFrame(animar)
    }

    const actualizar = () => {

        if (visible && !reducir.matches && !document.hidden) {

            if (frame === 0) {
                frame = requestAnimationFrame(animar)
            }

        } else {

            cancelAnimationFrame(frame)

            frame = 0
            anterior = 0
            ultimoDibujo = 0
        }
    }

    workCamara.hidden = false
    ajustar()
    poster.hidden = true

    const observador = new IntersectionObserver((entradas) => {

        visible = entradas[0].isIntersecting
        actualizar()

    }, {
        threshold: 0.2
    })

    observador.observe(workCamara)

    const resize = new ResizeObserver(ajustar)
    resize.observe(workCamara)

    reducir.addEventListener(`change`, actualizar)
    document.addEventListener(`visibilitychange`, actualizar)
}

if (workCamara) {

    iniciarWorkCamara().catch((error) => {

        console.warn(error)
        workCamara.hidden = true

        const poster = document.querySelector(`.Work-image--digital .Work-poster`)

        if (poster) {
            poster.hidden = false
        }
    })
}