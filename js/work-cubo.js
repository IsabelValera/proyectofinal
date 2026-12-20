// Integración del cubo 3D mediante Canvas con ayuda de IA.
// Reutilizamos el motor original de INDEX.

// Integración del cubo 3D mediante Canvas con ayuda de IA.
// Reutilizamos el motor original de INDEX.
// Rotación automática y resolución optimizada.

const workCubo = document.querySelector(`.Work-canvas--branding`)

const iniciarWorkCubo = async () => {

    const poster = document.querySelector(`.Work-image--branding .Work-poster`)
    const ctx = workCubo.getContext(`2d`)

    if (!ctx || !poster) return

    // Cargar el modelo 3D

    const respuesta = await fetch(`assets/models/cubo.glb`)

    if (!respuesta.ok) {
        throw Error(`No se pudo cargar cubo.glb`)
    }

    const buffer = await respuesta.arrayBuffer()

    const dibujar = await prepararMotorCubo(buffer, workCubo, ctx)

    // Configuración de la animación

    const reducir = window.matchMedia(`(prefers-reduced-motion: reduce)`)

    let angulo = Math.PI / 4
    let anterior = 0
    let ultimoDibujo = 0
    let frame = 0
    let visible = false

    // Ajustar resolución del canvas

    const ajustar = () => {

        const ancho = workCubo.clientWidth
        const escala = Math.min(window.devicePixelRatio || 1, 2)

        const lado = Math.min(Math.round(ancho * escala), 640)

        if (lado === 0) return

        if (workCubo.width !== lado || workCubo.height !== lado) {
            workCubo.width = lado
            workCubo.height = lado
        }

        dibujar(angulo)
    }

    // Rotación automática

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

        // Limitamos el renderizado a unos 24 FPS

        if (ultimoDibujo === 0 || tiempo - ultimoDibujo >= 1000 / 24) {

            dibujar(angulo)

            ultimoDibujo = tiempo
        }

        frame = requestAnimationFrame(animar)
    }

    // Activar o detener la animación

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

    // Mostrar el canvas cuando el modelo esté preparado

    workCubo.hidden = false

    ajustar()

    poster.hidden = true

    // Observar si el cubo está visible

    const observador = new IntersectionObserver((entradas) => {

        visible = entradas[0].isIntersecting

        actualizar()

    }, {
        threshold: 0.2
    })

    observador.observe(workCubo)

    // Ajustar el canvas al cambiar su tamaño

    const resize = new ResizeObserver(ajustar)

    resize.observe(workCubo)

    // Respetar preferencias de movimiento reducido

    reducir.addEventListener(`change`, actualizar)

    // Detener la animación cuando la pestaña no está visible

    document.addEventListener(`visibilitychange`, actualizar)
}

// Iniciar el cubo en WORK

if (workCubo) {

    iniciarWorkCubo().catch((error) => {

        console.warn(error)

        workCubo.hidden = true

        const poster = document.querySelector(`.Work-image--branding .Work-poster`)

        if (poster) {
            poster.hidden = false
        }
    })
}