// Ratón 3D integrado mediante Canvas y WebGL2 con ayuda de IA.
// Reutilizamos prepararMotorRaton de INDEX.
// Rotación automática cuando el objeto está visible.

const workRaton = document.querySelector(`.Work-canvas--web`)

const iniciarWorkRaton = async () => {

    const poster = document.querySelector(`.Work-image--web .Work-poster`)

    if (!poster) return

    const respuesta = await fetch(`assets/models/web-ux-ui.glb`)

    if (!respuesta.ok) {
        throw Error(`No se pudo cargar web-ux-ui.glb`)
    }

    const buffer = await respuesta.arrayBuffer()

    const dibujar = await prepararMotorRaton(buffer, workRaton)

    const reducir = window.matchMedia(`(prefers-reduced-motion: reduce)`)

    let angulo = 1.57
    let anterior = 0
    let frame = 0
    let visible = false

    // Dibujar el modelo

    const renderizar = () => {
        return dibujar(angulo)
    }

    // Rotación automática

    const animar = (tiempo) => {

        frame = 0

        if (!visible || reducir.matches || document.hidden) {
            anterior = 0
            return
        }

        if (anterior !== 0) {
            angulo += Math.min(tiempo - anterior, 100) * 0.0005
        }

        anterior = tiempo

        renderizar()

        frame = requestAnimationFrame(animar)
    }

    // Activar o detener la rotación

    const actualizar = () => {

        if (visible && !reducir.matches && !document.hidden) {

            if (frame === 0) {
                frame = requestAnimationFrame(animar)
            }

        } else {

            cancelAnimationFrame(frame)

            frame = 0
            anterior = 0
        }
    }

    // Mostrar el canvas cuando el modelo esté preparado

    workRaton.hidden = false

    if (!renderizar()) {
        throw Error(`No se pudo dibujar el ratón`)
    }

    poster.hidden = true

    // Detectar cuándo aparece en pantalla

    const observador = new IntersectionObserver((entradas) => {

        visible = entradas[0].isIntersecting
        actualizar()

    }, {
        threshold: 0.2
    })

    observador.observe(workRaton)

    // Adaptar el renderizado al tamaño del canvas

    const resize = new ResizeObserver(renderizar)
    resize.observe(workRaton)

    reducir.addEventListener(`change`, actualizar)
    document.addEventListener(`visibilitychange`, actualizar)
}

if (workRaton) {

    iniciarWorkRaton().catch((error) => {

        console.warn(error)

        workRaton.hidden = true

        const poster = document.querySelector(`.Work-image--web .Work-poster`)

        if (poster) {
            poster.hidden = false
        }
    })
}