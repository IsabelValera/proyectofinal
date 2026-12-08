# Portfolio personal — Isabel Valera

**PEC 4 · Maquetación web**  
**Máster de Diseño Web + UX/UI · CEI**

**Web publicada:** [Portfolio de Isabel Valera](https://isabelvalera.github.io/proyectofinal/index.html)  
**Diseño de referencia:** [Portfolio en Figma (PEC 3)](https://www.figma.com/design/8uqAiI98dLtTSdZRPOeFWj/Portfolio-Isabel-Valera?node-id=110-2)

## Descripción del proyecto

Este proyecto consiste en la maquetación de mi portfolio personal como diseñadora gráfica multidisciplinar. Su objetivo es presentar proyectos de identidad visual y otras áreas creativas mediante una experiencia de navegación clara y una dirección de arte editorial y lúdica.

La propuesta visual utiliza las tipografías Space Grotesk y Space Mono, una paleta de crema, azul, rosa y amarillo, y composiciones que combinan imágenes de proyectos con elementos superpuestos. El desarrollo parte del diseño realizado en Figma durante la PEC 3.

## Páginas maquetadas

| Página | Archivo | Contenido |
| --- | --- | --- |
| Home | `index.html` | Presentación del portfolio, categorías creativas, tarjeta «What I do» y trabajo destacado. |
| Selected Work | `work.html` | Vista general de las áreas de trabajo. |
| Branding & Identity | `brand.html` | Selección de proyectos de identidad visual. |
| Trama Burguer | `trama.html` | Proyecto de branding inspirado en el cine y la cultura pop. |
| Valerio | `valerio.html` | Identidad visual de una panadería artesanal. |
| MAHO | `maho.html` | Identidad visual de un estudio de cerámica artesanal. |
| About Me | `aboutme.html` | Presentación personal, herramientas, habilidades y experiencia. |
| Contact | `contact.html` | Correo electrónico y enlaces a perfiles profesionales. |

## Tecnologías y metodología

- **HTML5:** estructura semántica y navegación mediante enlaces.
- **CSS3:** CSS nesting, Flexbox, Grid, variables personalizadas, media queries, transiciones y animaciones vinculadas al scroll.
- **JavaScript:** interacción de la tarjeta «Read More / What I do», mediante eventos y clases de estado.
- **SUIT CSS:** nomenclatura organizada por componentes, elementos y modificadores.
- **Recursos gráficos:** imágenes JPG, PNG, WebP y SVG.

Los archivos HTML, CSS y JavaScript se han trabajado sin frameworks. **No se ha utilizado Sass**.

## Componentes y organización

- **Header y navegación:** patrón común de logotipo y enlaces entre páginas.
- **Footer:** bloque de contacto y redes sociales presente en las páginas correspondientes.
- **Hero:** composiciones de entrada y títulos de cada página.
- **Tarjetas y secciones de proyectos:** imágenes, textos descriptivos y enlaces a páginas de detalle.
- **Slider «What I do»:** tarjeta con giro mediante JavaScript; navegación interna entre categorías aún pendiente.
- **Next Project:** enlaces para continuar de un proyecto de branding al siguiente.
- **Responsive:** adaptación de composiciones, imágenes y textos a diferentes anchos de pantalla.

Los componentes mantienen un lenguaje visual común, aunque algunos estilos de Header y Footer todavía están repetidos en distintas hojas CSS.

## Adaptaciones respecto a Figma (PEC 3)

- Se han ajustado tamaños, espaciados y distribuciones para trasladar el diseño a una web responsive.
- Los objetos de la portada se presentan actualmente como imágenes, en lugar de modelos 3D interactivos.
- En las páginas de proyecto se han adaptado las composiciones de imágenes superpuestas a los recursos gráficos definitivos.
- Se han desarrollado las páginas individuales de Trama, Valerio y MAHO y sus enlaces de navegación.
- En pantallas estrechas, las composiciones de varias columnas se reorganizan para facilitar la lectura.

## Mapa de navegación

```mermaid
flowchart TD
    HOME["Home · index.html"] --> WORK["Selected Work · work.html"]
    HOME --> BRAND["Branding & Identity · brand.html"]
    HOME --> ABOUT["About Me · aboutme.html"]
    HOME --> CONTACT["Contact · contact.html"]
    WORK --> BRAND
    BRAND --> TRAMA["Trama · trama.html"]
    BRAND --> VALERIO["Valerio · valerio.html"]
    BRAND --> MAHO["MAHO · maho.html"]
    TRAMA -->|Next Project| VALERIO
    VALERIO -->|Next Project| MAHO
    MAHO -->|Next Project| TRAMA
```

El Header permite acceder a Work, About Me y Contact desde las páginas del portfolio; el logotipo enlaza a Home.

## Estructura del proyecto

```text
proyectofinal/
├── index.html
├── work.html
├── brand.html
├── trama.html
├── valerio.html
├── maho.html
├── aboutme.html
├── contact.html
├── css/
│   ├── index.css
│   ├── work.css
│   ├── brand.css
│   ├── trama.css
│   ├── valerio.css
│   ├── maho.css
│   ├── aboutme.css
│   └── contact.css
├── js/
│   └── index.js
├── assets/
└── README.md
```

## Visualización

1. Descargar o clonar el repositorio.
2. Abrir la carpeta en Visual Studio Code.
3. Abrir `index.html` con Live Server o consultar la [versión publicada](https://isabelvalera.github.io/proyectofinal/index.html).

## Estado y trabajo pendiente

La navegación entre las páginas desarrolladas y el giro de la tarjeta «What I do» están implementados. Los efectos de entrada al hacer scroll se realizan mediante CSS.

Quedan para una fase posterior:

- Programar las flechas que cambian el contenido del Slider.
- Desarrollar las páginas específicas de Editorial & Print, Digital & Social y Web & UX/UI; sus enlaces actuales todavía no conducen a una página de categoría propia.
- Incorporar el favicon y las etiquetas Open Graph.
- Completar la comprobación en un dispositivo móvil real y revisar los ajustes necesarios.

Durante la revisión se ha utilizado **Nu HTML Checker** y el **validador CSS del W3C**. Este último señala `animation-timeline` y `animation-range` como propiedades no reconocidas en el perfil utilizado, aunque son propiedades CSS documentadas.

---

**Diseño y desarrollo:** Isabel Valera.
