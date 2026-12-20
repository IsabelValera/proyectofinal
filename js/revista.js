// Integracion de la revista 3D en Canvas con ayuda de IA.
// El enlace de Editorial sigue gestionando el clic.
const iniciarRevista = async (cv) => {
    const enlace = cv.closest(`.Hero-link`)
    const poster = enlace.querySelector(`.Hero-revistaPoster`)
    const ctx = cv.getContext(`2d`)
    if (!ctx) return

    const respuesta = await fetch(`assets/models/editorial-print.glb`)
    if (!respuesta.ok) throw Error(`No se pudo cargar editorial-print.glb`)
    const buffer = await respuesta.arrayBuffer()
    const dibujar = await prepararMotorRevista(buffer, cv, ctx)
    const reducir = window.matchMedia(`(prefers-reduced-motion: reduce)`)
    let angulo = -.46
    let anterior = 0
    let frame = 0

    // Resolucion 1x. Un punto del dibujo por cada pixel CSS.
    const ajustar = () => {
        const lado = cv.clientWidth
        if (!lado) return
        cv.width = lado
        cv.height = lado
        dibujar(angulo)
    }

    const animar = (tiempo) => {
        if (anterior) angulo += Math.min(tiempo - anterior, 100) * .00087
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
    enlace.addEventListener(`pointerenter`, (evento) => {
        if (evento.pointerType === `mouse`) girar()
    })
    enlace.addEventListener(`pointerleave`, detener)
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

    observarScroll.observe(enlace)
    if (enlace.matches(`:hover`) && window.matchMedia(`(hover: hover)`).matches) girar()
}

// Motor adaptado del visor original, exclusivo de este GLB.
// Lee la geometria y dibuja los triangulos con la textura fotografica.
const prepararMotorRevista = async (buffer, cv, ctx) => {
    const d = new DataView(buffer), jlen = d.getUint32(12, true), j = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jlen))), base = 28 + jlen;
    const bytes = (i) => {
        const v = j.bufferViews[i];
        return new Uint8Array(buffer, base + (v.byteOffset || 0), v.byteLength)
    }
    const accessor = (i) => {
        const a = j.accessors[i], b = bytes(a.bufferView);
        return a.componentType === 5126 ? new Float32Array(b.buffer, b.byteOffset, a.count * (a.type === 'VEC2' ? 2 : 3)) : new Uint16Array(b.buffer, b.byteOffset, a.count)
    }
    const meshes = j.meshes[0].primitives.map(p => ({ p: accessor(p.attributes.POSITION), n: accessor(p.attributes.NORMAL), uv: accessor(p.attributes.TEXCOORD_0), tri: accessor(p.indices), textured: p.material === 0 }));
    const pitch = -.46, dist = 7.6;
    const draw = (angulo) => {
        const w = cv.width, h = cv.height;
        const img = ctx.createImageData(w, h), out = img.data, zbuf = new Float32Array(w * h);
        zbuf.fill(0);
        const sy = Math.sin(angulo), cy = Math.cos(angulo), sp = Math.sin(pitch), cp = Math.cos(pitch), zx = cp * sy, zy = sp, zz = cp * cy, xx = cy, xz = -sy, yx = -sp * sy, yy = cp, yz = -sp * cy, f = h * 1.86;
        for (const m of meshes) {
            const count = m.p.length / 3, px = new Float32Array(count), py = new Float32Array(count), iz = new Float32Array(count), lit = new Float32Array(count);
            for (let i = 0; i < count; i++) {
                const k = i * 3, x = m.p[k], y = m.p[k + 1], z = m.p[k + 2], inv = 1 / (dist - x * zx - y * zy - z * zz);
                iz[i] = inv;
                const horizontal = (x * xx + z * xz) * inv * f
                const vertical = (x * yx + y * yy + z * yz) * inv * f
                px[i] = w / 2 + horizontal * Math.cos(.32) - vertical * Math.sin(.32)
                py[i] = h * .50 - horizontal * Math.sin(.32) - vertical * Math.cos(.32)
                lit[i] = .84 + .16 * Math.max(0, m.n[k] * .347 + m.n[k + 1] * .781 + m.n[k + 2] * .521)
            }
            for (let i = 0; i < m.tri.length; i += 3) {
                const a = m.tri[i], b = m.tri[i + 1], c = m.tri[i + 2], ax = px[a], ay = py[a], bx = px[b], by = py[b], cx = px[c], cy = py[c], den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
                if (Math.abs(den) < .001) continue;
                const minx = Math.max(0, Math.floor(Math.min(ax, bx, cx))), maxx = Math.min(w - 1, Math.ceil(Math.max(ax, bx, cx))), miny = Math.max(0, Math.floor(Math.min(ay, by, cy))), maxy = Math.min(h - 1, Math.ceil(Math.max(ay, by, cy)));
                for (let y = miny; y <= maxy; y++) {
                    for (let x = minx; x <= maxx; x++) {
                        let l = ((by - cy) * (x + .5 - cx) + (cx - bx) * (y + .5 - cy)) / den, v = ((cy - ay) * (x + .5 - cx) + (ax - cx) * (y + .5 - cy)) / den, k = 1 - l - v;
                        if (l < 0 || v < 0 || k < 0) continue;
                        l *= iz[a];
                        v *= iz[b];
                        k *= iz[c];
                        const z = l + v + k, idx = y * w + x;
                        if (z <= zbuf[idx]) continue;
                        zbuf[idx] = z;
                        l /= z;
                        v /= z;
                        k /= z;
                        const light = lit[a] * l + lit[b] * v + lit[c] * k, oi = idx * 4;
                        out[oi + 3] = 255;
                        if (m.textured) {
                            const u = m.uv[2 * a] * l + m.uv[2 * b] * v + m.uv[2 * c] * k, t = m.uv[2 * a + 1] * l + m.uv[2 * b + 1] * v + m.uv[2 * c + 1] * k, ti = (Math.min(th - 1, Math.max(0, Math.floor(t * th))) * tw + Math.min(tw - 1, Math.max(0, Math.floor(u * tw)))) * 4;
                            out[oi] = tex[ti] * light;
                            out[oi + 1] = tex[ti + 1] * light;
                            out[oi + 2] = tex[ti + 2] * light
                        }
                        else {
                            out[oi] = out[oi + 1] = out[oi + 2] = 28 * light
                        }
                    }
                }
            }
        }
        ctx.putImageData(img, 0, 0)
    }
    const image = j.images[0]
    const bitmap = await createImageBitmap(new Blob([bytes(image.bufferView)], { type: image.mimeType }))
    const tc = document.createElement(`canvas`)
    const tw = tc.width = bitmap.width
    const th = tc.height = bitmap.height
    const tctx = tc.getContext(`2d`)
    tctx.drawImage(bitmap, 0, 0)
    const tex = tctx.getImageData(0, 0, tw, th).data
    bitmap.close()
    tc.width = 1
    return draw
}

const heroRevista = document.querySelector(`.Hero-revistaCanvas`)
if (heroRevista) {
    iniciarRevista(heroRevista).catch((error) => {
        heroRevista.hidden = true
        heroRevista.closest(`.Hero-link`).querySelector(`.Hero-revistaPoster`).hidden = false
        console.warn(error)
    })
}
