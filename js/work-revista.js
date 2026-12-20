// Revista 3D integrada mediante Canvas con ayuda de IA.
// Reutilizamos el motor original de INDEX.
// Rotación automática y resolución optimizada.

const workRevista = document.querySelector(`.Work-canvas--editorial`)

const iniciarWorkRevista = async () => {

    const poster = document.querySelector(`.Work-image--editorial .Work-poster`)
    const ctx = workRevista.getContext(`2d`)

    if (!ctx || !poster) return

    const respuesta = await fetch(`assets/models/editorial-print.glb`)

    if (!respuesta.ok) {
        throw Error(`No se pudo cargar editorial-print.glb`)
    }

    const buffer = await respuesta.arrayBuffer()
    const dibujar = await prepararMotorRevista(buffer, workRevista, ctx)

    const reducir = window.matchMedia(`(prefers-reduced-motion: reduce)`)

    let angulo = -0.46
    let anterior = 0
    let ultimoDibujo = 0
    let frame = 0
    let visible = false

    const ajustar = () => {

        const ancho = workRevista.clientWidth
        const escala = Math.min(window.devicePixelRatio || 1, 2)
        const lado = Math.min(Math.round(ancho * escala), 640)

        if (lado === 0) return

        if (workRevista.width !== lado || workRevista.height !== lado) {
            workRevista.width = lado
            workRevista.height = lado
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

    // Mostrar el modelo cuando esté preparado

    workRevista.hidden = false
    ajustar()
    poster.hidden = true

    // Rotar únicamente cuando sea visible

    const observador = new IntersectionObserver((entradas) => {

        visible = entradas[0].isIntersecting
        actualizar()

    }, {
        threshold: 0.2
    })

    observador.observe(workRevista)

    const resize = new ResizeObserver(ajustar)
    resize.observe(workRevista)

    reducir.addEventListener(`change`, actualizar)
    document.addEventListener(`visibilitychange`, actualizar)
}

if (workRevista) {

    iniciarWorkRevista().catch((error) => {

        console.warn(error)
        workRevista.hidden = true

        const poster = document.querySelector(`.Work-image--editorial .Work-poster`)

        if (poster) {
            poster.hidden = false
        }
    })
}