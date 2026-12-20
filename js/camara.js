// Camara 3D en Canvas; usa el mismo esquema que revista.js.
// Integracion del motor grafico con ayuda de IA. Mantiene el enlace del Hero.
// Cuando el raton entra en .Hero-object--camara, comienza a girar.
// Cuando sale, detiene el giro. Al hacer clic en el enlace, navega.
// Respeta la preferencia del usuario de reducir movimiento.

const iniciarCamara = async (cv) => {
    const objeto = cv.closest(`.Hero-object--camara`)
    const enlace = cv.closest(`.Hero-link`)
    const poster = objeto.querySelector(`.Hero-camaraPoster`)
    const ctx = cv.getContext(`2d`)
    if (!ctx || !enlace || !poster) return

    const respuesta = await fetch(`assets/models/digital-social.glb`)
    if (!respuesta.ok) throw Error(`No se pudo cargar digital-social.glb`)
    const buffer = await respuesta.arrayBuffer()
    const dibujar = await prepararMotorCamara(buffer, cv, ctx)
    const reducir = window.matchMedia(`(prefers-reduced-motion: reduce)`)

    let angulo = -.42
    let anterior = 0
    let frame = 0

    const ajustar = () => {
        const lado = Math.round(cv.clientWidth)
        if (!lado) return
        cv.width = lado
        cv.height = lado
        dibujar(angulo)
    }

    const animar = (tiempo) => {
        if (anterior) angulo += Math.min(tiempo - anterior, 100) * .0008
        anterior = tiempo
        dibujar(angulo)
        frame = requestAnimationFrame(animar)
    }

    const detener = () => {
        cancelAnimationFrame(frame)
        frame = 0
        anterior = 0
        cv.classList.remove(`isActive`)
    }

    const girar = () => {
        if (reducir.matches || frame) return
        cv.classList.add(`isActive`)
        frame = requestAnimationFrame(animar)
    }

    cv.hidden = false
    ajustar()
    poster.hidden = true

    objeto.addEventListener(`pointerenter`, (e) => {
        if (e.pointerType === `mouse`) girar()
    })
    objeto.addEventListener(`pointerleave`, detener)
    window.addEventListener(`blur`, detener)
    reducir.addEventListener(`change`, detener)

    const observador = new ResizeObserver(ajustar)
    observador.observe(cv)

    // Interaccion mediante scroll en dispositivos tactiles

    const comprobarVisibilidad = (entradas) => {

        const movil = window.matchMedia(`(hover: none)`)

        if (!movil.matches) return

        if (entradas[0].isIntersecting) {
            girar()
        } else {
            detener()
        }
    }

    const observarScroll = new IntersectionObserver(comprobarVisibilidad, {
        threshold: 0.5
    })

    observarScroll.observe(objeto)

    if (objeto.matches(`:hover`) && window.matchMedia(`(hover: hover)`).matches) girar()
}

// Renderizador exclusivo de este GLB: triangulos + atlas de textura embebido.
// Esta parte es un motor grafico, no una tecnica del ejercicio de JS de Eduardo.
const prepararMotorCamara = async (buffer, cv, ctx) => {
    const datos = new DataView(buffer)
    const longitudJSON = datos.getUint32(12, true)
    const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, longitudJSON)))
    const base = 28 + longitudJSON

    const bytes = (indice) => {
        const vista = gltf.bufferViews[indice]
        return new Uint8Array(buffer, base + (vista.byteOffset || 0), vista.byteLength)
    }

    const accessor = (indice) => {
        const dato = gltf.accessors[indice]
        const contenido = bytes(dato.bufferView)
        const componentes = dato.type === `VEC2` ? 2 : dato.type === `VEC3` ? 3 : 1
        if (dato.componentType === 5126) {
            return new Float32Array(contenido.buffer, contenido.byteOffset, dato.count * componentes)
        }
        if (dato.componentType === 5123) {
            return new Uint16Array(contenido.buffer, contenido.byteOffset, dato.count * componentes)
        }
        throw Error(`Accessor del GLB no compatible`)
    }

    const mallas = gltf.meshes[0].primitives.map((primitiva) => ({
        posiciones: accessor(primitiva.attributes.POSITION),
        normales: accessor(primitiva.attributes.NORMAL),
        uv: accessor(primitiva.attributes.TEXCOORD_0),
        triangulos: accessor(primitiva.indices),
        tieneTextura: primitiva.material === 0
    }))

    const imagenGLB = gltf.images[0]
    const bitmap = await createImageBitmap(new Blob([bytes(imagenGLB.bufferView)], { type: imagenGLB.mimeType }))
    const texturaCanvas = document.createElement(`canvas`)
    const tw = texturaCanvas.width = bitmap.width
    const th = texturaCanvas.height = bitmap.height
    const texturaContexto = texturaCanvas.getContext(`2d`, { willReadFrequently: true })
    texturaContexto.drawImage(bitmap, 0, 0)
    const tex = texturaContexto.getImageData(0, 0, tw, th).data
    bitmap.close()
    texturaCanvas.width = 1

    const pitch = .28
    const distancia = 6.5

    const dibujar = (angulo) => {
        const w = cv.width
        const h = cv.height
        const pixeles = ctx.createImageData(w, h)
        const salida = pixeles.data
        const profundidad = new Float32Array(w * h)

        const sy = Math.sin(angulo), cy = Math.cos(angulo)
        const sp = Math.sin(pitch), cp = Math.cos(pitch)
        const zx = cp * sy, zy = sp, zz = cp * cy
        const xx = cy, xz = -sy
        const yx = -sp * sy, yy = cp, yz = -sp * cy
        const f = h * 1.35

        for (const malla of mallas) {
            const total = malla.posiciones.length / 3
            const px = new Float32Array(total)
            const py = new Float32Array(total)
            const invZ = new Float32Array(total)
            const luz = new Float32Array(total)

            for (let i = 0; i < total; i++) {
                const k = i * 3
                const x = malla.posiciones[k]
                const y = malla.posiciones[k + 1]
                const z = malla.posiciones[k + 2]
                const inv = 1 / (distancia - x * zx - y * zy - z * zz)
                invZ[i] = inv
                px[i] = w / 2 + (x * xx + z * xz) * inv * f
                py[i] = h / 2 - (x * yx + y * yy + z * yz) * inv * f
                luz[i] = .83 + .17 * Math.max(0, malla.normales[k] * .347 + malla.normales[k + 1] * .781 + malla.normales[k + 2] * .521)
            }

            for (let i = 0; i < malla.triangulos.length; i += 3) {
                const a = malla.triangulos[i]
                const b = malla.triangulos[i + 1]
                const c = malla.triangulos[i + 2]
                const ax = px[a], ay = py[a], bx = px[b], by = py[b], cx = px[c], cyT = py[c]
                const den = (by - cyT) * (ax - cx) + (cx - bx) * (ay - cyT)
                if (Math.abs(den) < .001) continue

                const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx)))
                const maxX = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx)))
                const minY = Math.max(0, Math.floor(Math.min(ay, by, cyT)))
                const maxY = Math.min(h - 1, Math.ceil(Math.max(ay, by, cyT)))

                for (let y = minY; y <= maxY; y++) {
                    for (let x = minX; x <= maxX; x++) {
                        let l = ((by - cyT) * (x + .5 - cx) + (cx - bx) * (y + .5 - cyT)) / den
                        let v = ((cyT - ay) * (x + .5 - cx) + (ax - cx) * (y + .5 - cyT)) / den
                        let k = 1 - l - v
                        if (l < 0 || v < 0 || k < 0) continue

                        l *= invZ[a]
                        v *= invZ[b]
                        k *= invZ[c]
                        const z = l + v + k
                        const indice = y * w + x
                        if (z <= profundidad[indice]) continue
                        profundidad[indice] = z
                        l /= z
                        v /= z
                        k /= z

                        const iluminacion = luz[a] * l + luz[b] * v + luz[c] * k
                        const pxIndice = indice * 4
                        salida[pxIndice + 3] = 255
                        if (malla.tieneTextura) {
                            const u = malla.uv[2 * a] * l + malla.uv[2 * b] * v + malla.uv[2 * c] * k
                            const t = malla.uv[2 * a + 1] * l + malla.uv[2 * b + 1] * v + malla.uv[2 * c + 1] * k
                            const tx = Math.min(tw - 1, Math.max(0, Math.floor(u * tw)))
                            const ty = Math.min(th - 1, Math.max(0, Math.floor(t * th)))
                            const texIndice = (ty * tw + tx) * 4
                            salida[pxIndice] = tex[texIndice] * iluminacion
                            salida[pxIndice + 1] = tex[texIndice + 1] * iluminacion
                            salida[pxIndice + 2] = tex[texIndice + 2] * iluminacion
                        } else {
                            salida[pxIndice] = 28 * iluminacion
                            salida[pxIndice + 1] = 28 * iluminacion
                            salida[pxIndice + 2] = 28 * iluminacion
                        }
                    }
                }
            }
        }
        ctx.putImageData(pixeles, 0, 0)
    }

    return dibujar
}

const heroCamara = document.querySelector(`.Hero-camaraCanvas`)
if (heroCamara) {
    iniciarCamara(heroCamara).catch((error) => {
        heroCamara.hidden = true
        const poster = heroCamara.closest(`.Hero-object--camara`).querySelector(`.Hero-camaraPoster`)
        poster.hidden = false
        console.warn(error)
    })
}
