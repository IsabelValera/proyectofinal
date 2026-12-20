// WEB & UX/UI — raton GLB 3D del Hero. Integracion asistida por IA.
// CUANDO el raton entra en .Hero-object--raton, INICIAR el giro.
// CUANDO sale, DETENER el giro. El enlace .Hero-link sigue navegando.
// La velocidad angular coincide con la del cubo: 0.0008 rad/ms.
// El modelo usa WebGL2; no requiere librerias ni CDN externos.

'use strict'

// Integración del ratón 3D mediante WebGL2 con ayuda de IA.
// Motor gráfico compartido entre el Hero y el Slider.

const prepararMotorRaton = async (buffer, cv) => {

    const gl = cv.getContext(`webgl2`, {
        alpha: true,
        antialias: true,
        premultipliedAlpha: false,
        preserveDrawingBuffer: true
    })

    if (!gl) throw Error(`Este navegador no admite WebGL2`)

    const datos = new DataView(buffer)

    if (datos.getUint32(0, true) !== 0x46546c67) {
        throw Error(`El archivo no es GLB`)
    }

    const longitudJSON = datos.getUint32(12, true)
    const modelo = JSON.parse(new TextDecoder().decode(
        new Uint8Array(buffer, 20, longitudJSON)
    ))

    const inicioDatos = 28 + longitudJSON

    const bytes = (indice) => {
        const vista = modelo.bufferViews[indice]

        return new Uint8Array(
            buffer,
            inicioDatos + (vista.byteOffset || 0),
            vista.byteLength
        )
    }

    // MOTOR GRAFICO

    const normalize = (a) => {
        const l = Math.hypot(...a)
        return a.map(x => x / l)
    }

    const cross = (a, b) => [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
    ]

    const dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0)

    const view = (eye) => {
        const z = normalize(eye)
        const x = normalize(cross([0, 1, 0], z))
        const y = cross(z, x)

        return new Float32Array([
            x[0], y[0], z[0], 0,
            x[1], y[1], z[1], 0,
            x[2], y[2], z[2], 0,
            -dot(x, eye), -dot(y, eye), -dot(z, eye), 1
        ])
    }

    const projection = (aspect) => {
        const f = 1 / Math.tan(Math.PI / 7.6)
        const a = .1
        const b = 100

        return new Float32Array([
            f / aspect, 0, 0, 0,
            0, f, 0, 0,
            0, 0, (b + a) / (a - b), -1,
            0, 0, 2 * b * a / (a - b), 0
        ])
    }

    const shader = (type, src) => {
        const s = gl.createShader(type)

        gl.shaderSource(s, src)
        gl.compileShader(s)

        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
            throw Error(gl.getShaderInfoLog(s))
        }

        return s
    }

    const vert = `#version 300 es
    layout(location=0) in vec3 position;
    layout(location=1) in vec3 normal;
    layout(location=2) in vec2 uv;
    uniform mat4 V,P;
    out vec3 N,world;
    out vec2 tex;

    void main(){
        N=normal;
        world=position;
        tex=uv;
        gl_Position=P*V*vec4(position,1.);
    }`

    const frag = `#version 300 es
    precision highp float;
    in vec3 N,world;
    in vec2 tex;
    uniform sampler2D photo;
    uniform bool textured;
    uniform vec3 tint,eye;
    uniform float metallic,roughness;
    out vec4 color;

    float panel(vec3 r,vec3 d,vec3 up,float w,float h){
        vec3 a=normalize(cross(up,d));
        vec3 b=cross(d,a);
        float den=max(dot(r,d),.001);
        float x=abs(dot(r,a)/den);
        float y=abs(dot(r,b)/den);
        float blur=.045+roughness*.38;

        return (1.-smoothstep(w,w+blur,x))
        *(1.-smoothstep(h,h+blur,y))
        *smoothstep(.0,.13,dot(r,d));
    }

    void main(){
        vec3 n=normalize(N);
        vec3 v=normalize(eye-world);
        vec3 r=reflect(-v,n);
        vec3 c=tint;

        if(textured)c*=pow(texture(photo,tex).rgb,vec3(2.2));

        float ndv=max(dot(n,v),0.);
        vec3 e=vec3(.15,.135,.145)
        +vec3(.24)*smoothstep(-.4,.85,r.y);

        e+=vec3(5.3)*panel(r,normalize(vec3(-.75,1.,.55)),vec3(0,0,1),.47,.85);
        e+=vec3(3.6)*panel(r,normalize(vec3(.8,.95,-.5)),vec3(0,0,1),.25,.95);
        e+=vec3(1.6)*panel(r,normalize(vec3(.7,.12,.9)),vec3(0,1,0),.55,.18);
        e+=vec3(1.5)*panel(r,normalize(vec3(1.,-.12,0.)),vec3(0,1,0),.85,.66);
        e+=vec3(.90)*panel(r,normalize(vec3(-.55,.15,-1.)),vec3(0,1,0),.65,.22);

        vec3 f0=mix(vec3(.04),c,metallic);
        vec3 f=f0+(1.-f0)*pow(1.-ndv,5.);
        vec3 diff=c*(.48+.65*max(dot(n,normalize(vec3(.5,1.,.5))),0.));
        vec3 rgb=diff*(1.-metallic)+e*f;

        rgb=pow(clamp(rgb/(1.+.13*rgb),0.,1.),vec3(1./2.2));

        color=vec4(rgb,1.);
    }`

    const programa = gl.createProgram()

    gl.attachShader(programa, shader(gl.VERTEX_SHADER, vert))
    gl.attachShader(programa, shader(gl.FRAGMENT_SHADER, frag))
    gl.linkProgram(programa)

    if (!gl.getProgramParameter(programa, gl.LINK_STATUS)) {
        throw Error(gl.getProgramInfoLog(programa))
    }

    gl.useProgram(programa)

    const vincularAccessor = (indice, destino) => {
        const accesor = modelo.accessors[indice]
        const almacen = gl.createBuffer()

        gl.bindBuffer(destino, almacen)
        gl.bufferData(destino, bytes(accesor.bufferView), gl.STATIC_DRAW)

        return accesor
    }

    const mallas = modelo.meshes[0].primitives.map((primitiva) => {

        const vao = gl.createVertexArray()

        gl.bindVertexArray(vao)

            ;[`POSITION`, `NORMAL`, `TEXCOORD_0`].forEach((atributo, i) => {

                const accesor = vincularAccessor(
                    primitiva.attributes[atributo],
                    gl.ARRAY_BUFFER
                )

                gl.enableVertexAttribArray(i)

                gl.vertexAttribPointer(
                    i,
                    atributo === `TEXCOORD_0` ? 2 : 3,
                    gl.FLOAT,
                    false,
                    0,
                    accesor.byteOffset || 0
                )
            })

        const indices = vincularAccessor(
            primitiva.indices,
            gl.ELEMENT_ARRAY_BUFFER
        )

        return {
            vao,
            cantidad: indices.count,
            tipo: indices.componentType,
            material: modelo.materials[primitiva.material].pbrMetallicRoughness
        }
    })

    const texturas = await Promise.all(modelo.images.map(async (imagen, i) => {

        const bitmap = await createImageBitmap(
            new Blob([bytes(imagen.bufferView)], {
                type: imagen.mimeType
            })
        )

        const textura = gl.createTexture()

        gl.activeTexture(gl.TEXTURE0 + i)
        gl.bindTexture(gl.TEXTURE_2D, textura)

        gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            gl.RGBA,
            gl.RGBA,
            gl.UNSIGNED_BYTE,
            bitmap
        )

        gl.generateMipmap(gl.TEXTURE_2D)

        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)

        const extension = gl.getExtension(`EXT_texture_filter_anisotropic`)

        if (extension) {
            gl.texParameterf(
                gl.TEXTURE_2D,
                extension.TEXTURE_MAX_ANISOTROPY_EXT,
                Math.min(8, gl.getParameter(extension.MAX_TEXTURE_MAX_ANISOTROPY_EXT))
            )
        }

        bitmap.close()

        return textura
    }))

    const ubicacion = (nombre) => gl.getUniformLocation(programa, nombre)

    const uniforms = {
        eye: ubicacion(`eye`),
        V: ubicacion(`V`),
        P: ubicacion(`P`),
        textured: ubicacion(`textured`),
        tint: ubicacion(`tint`),
        metallic: ubicacion(`metallic`),
        roughness: ubicacion(`roughness`)
    }

    gl.uniform1i(ubicacion(`photo`), 0)
    gl.enable(gl.DEPTH_TEST)
    gl.enable(gl.CULL_FACE)
    gl.clearColor(0, 0, 0, 0)

    const inclinacion = .20
    const distancia = 3.85

    const dibujar = (angulo) => {

        const dimension = Math.round(
            cv.clientWidth * Math.min(window.devicePixelRatio || 1, 2)
        )

        if (!dimension) return false

        if (cv.width !== dimension || cv.height !== dimension) {
            cv.width = dimension
            cv.height = dimension
        }

        gl.viewport(0, 0, dimension, dimension)
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

        const ojo = [
            distancia * Math.cos(inclinacion) * Math.sin(angulo),
            distancia * Math.sin(inclinacion),
            distancia * Math.cos(inclinacion) * Math.cos(angulo)
        ]

        gl.uniform3fv(uniforms.eye, ojo)
        gl.uniformMatrix4fv(uniforms.V, false, view(ojo))
        gl.uniformMatrix4fv(uniforms.P, false, projection(1))

        mallas.forEach((malla) => {

            const material = malla.material

            gl.uniform1i(uniforms.textured, material.baseColorTexture ? 1 : 0)
            gl.uniform3fv(uniforms.tint, material.baseColorFactor.slice(0, 3))
            gl.uniform1f(uniforms.metallic, material.metallicFactor)
            gl.uniform1f(uniforms.roughness, material.roughnessFactor)

            if (material.baseColorTexture) {
                gl.activeTexture(gl.TEXTURE0)
                gl.bindTexture(
                    gl.TEXTURE_2D,
                    texturas[material.baseColorTexture.index]
                )
            }

            gl.bindVertexArray(malla.vao)
            gl.drawElements(gl.TRIANGLES, malla.cantidad, malla.tipo, 0)
        })

        return true
    }

    return dibujar
}


    // HERO

    // CUANDO el raton entra en el objeto, INICIAR el giro.
    // CUANDO el raton sale del objeto, DETENER el giro.

    ; (() => {

        const canvas = document.querySelector(`.Hero-ratonCanvas`)

        if (!canvas) return

        const objeto = canvas.closest(`.Hero-object--raton`)
        const poster = objeto.querySelector(`.Hero-ratonPoster`)
        const reducir = window.matchMedia(`(prefers-reduced-motion: reduce)`)

        const iniciarRaton = async () => {

            const respuesta = await fetch(`assets/models/web-ux-ui.glb`)

            if (!respuesta.ok) throw Error(`No se pudo cargar el raton`)

            const buffer = await respuesta.arrayBuffer()
            const dibujarModelo = await prepararMotorRaton(buffer, canvas)

            let angulo = 1.57
            let anterior = 0
            let frame = 0

            const dibujar = () => dibujarModelo(angulo)

            const animar = (tiempo) => {

                if (anterior !== 0) {
                    angulo += Math.min(tiempo - anterior, 100) * .0008
                }

                anterior = tiempo

                dibujar()

                frame = requestAnimationFrame(animar)
            }

            const detener = () => {

                cancelAnimationFrame(frame)

                frame = 0
                anterior = 0

                canvas.classList.remove(`isActive`)
            }

            const girar = () => {

                if (reducir.matches || frame !== 0) return

                canvas.classList.add(`isActive`)

                frame = requestAnimationFrame(animar)
            }

            const entrar = (e) => {

                if (e.pointerType === `mouse`) girar()
            }

            canvas.hidden = false

            if (!dibujar()) throw Error(`No se pudo dibujar el raton`)

            poster.hidden = true

            objeto.addEventListener(`pointerenter`, entrar)
            objeto.addEventListener(`pointerleave`, detener)
            window.addEventListener(`blur`, detener)
            reducir.addEventListener(`change`, detener)

            const observador = new ResizeObserver(dibujar)

            observador.observe(canvas)
            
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

            if (
                objeto.matches(`:hover`) &&
                window.matchMedia(`(hover: hover)`).matches
            ) {
                girar()
            }
        }

        const mostrarError = (error) => {

            canvas.hidden = true
            poster.hidden = false

            console.warn(error)
        }

        iniciarRaton().catch(mostrarError)

    })()