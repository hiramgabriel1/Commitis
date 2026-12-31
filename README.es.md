<p align="center">
  <img src="docs/banner-es.svg" alt="Commitis: tu año en GitHub, con diagnóstico" width="100%">
</p>

<p align="center"><a href="README.md">English</a> · <b>Español</b></p>

**Escribe cualquier usuario de GitHub y recibe su 2026 como expediente clínico:** tipo de sangre, electrocardiograma, ingresos a urgencias, un diagnóstico y una receta que nadie va a seguir.

Sin login. Sin base de datos. Solo datos públicos.

**[Pide tu diagnóstico en commitiss.vercel.app](https://commitiss.vercel.app/)**

![Ocho hojas del expediente de @hiramgabriel1](docs/story-es.png)

<p align="center"><i>Paciente real. De hecho, es el autor.</i></p>

## Qué revisa el examen

| Prueba | Qué encuentra |
|---|---|
| **Análisis de sangre** | Tu tipo es tu lenguaje principal. TypeScript+ es muy común. |
| **Antecedentes** | Los repos que abriste este año, y los que no recibieron otro push después del primer día. |
| **Electrocardiograma** | 365 días de contribuciones, incluidos los días sin pulso. |
| **Ingreso a urgencias** | Tus peores 3 horas de commits, minuto a minuto. |
| **Reloj biológico** | La hora en que no deberías hacer commit, y haces. |
| **Ritmo semanal** | El día en que empeoran los síntomas. |
| **Prueba de escritura** | Tus mensajes de commit, corregidos con pluma roja. |
| **Diagnóstico** | Uno de 15 padecimientos, con receta. Se descarga en PNG. |

Cada expediente tiene 8 hojas como mínimo. Las hojas de commits aparecen cuando hay suficientes commits públicos que examinar.

## Es contagioso

![Planeta de puntos con focos del brote en 12 ciudades](docs/outbreak-es.png)

La portada tiene un planeta que puedes girar. Sus casos son datos de muestra: ninguno es una persona real.

## Cómo correrlo

Necesitas Node 22.18 o más reciente y [pnpm](https://pnpm.io). Desde la carpeta del proyecto:

```bash
pnpm install
pnpm dev
```

Abre [localhost:3000](http://localhost:3000) en español o [localhost:3000/en](http://localhost:3000/en) en inglés. Para ir directo a un expediente, usa `/u/<usuario>`.

### Agrega un token (opcional, recomendado)

Sin token, GitHub permite 60 consultas por hora y por IP: unos 30 pacientes nuevos. Con token el límite sube y la app lee los últimos 300 commits en vez de 100.

1. Crea un token de GitHub sin permisos especiales.
2. Copia `.env.example` como `.env.local`.
3. Pon tu `GITHUB_TOKEN` en `.env.local`. Git ignora ese archivo.

## Cómo funciona

1. **Leer.** El servidor pide a GitHub el perfil, los repos, el calendario de contribuciones y los últimos commits públicos. Las respuestas se guardan 6 horas.
2. **Medir.** [`lib/exam.ts`](lib/exam.ts) busca rachas, pausas, ráfagas, mensajes repetidos y errores de dedo.
3. **Diagnosticar.** [`lib/diagnose.ts`](lib/diagnose.ts) puntúa cada padecimiento y gana el más alto. No hay IA, solo umbrales y chistes malos.

Hecho con Next.js, React, TypeScript y [Motion](https://motion.dev). El planeta y el latido son canvas puro.

### Secreto médico

- Los mensajes de commit que parecen tener secretos, enlaces, correos o direcciones IP nunca se muestran.
- Nada de repos privados se muestra.
- Los expedientes piden a los buscadores que no los indexen.

### Efectos secundarios conocidos

- Solo cubre 2026.
- El calendario sale de la página pública de GitHub, no de su API. Si esa página cambia, hay que ajustar el lector.
- Si GitHub limita la búsqueda de commits, el expediente sale sin esas hojas.

## Contribuye

Se aceptan padecimientos nuevos, mejores chistes y más idiomas.

- **Chistes y textos:** [`lib/copy/es.ts`](lib/copy/es.ts) y [`lib/copy/en.ts`](lib/copy/en.ts). TypeScript avisa si a un idioma le falta una línea.
- **Padecimiento nuevo:** agrega su clave en [`lib/copy/types.ts`](lib/copy/types.ts), su texto en los dos idiomas y su regla en [`lib/diagnose.ts`](lib/diagnose.ts).

Antes de abrir un pull request:

```bash
pnpm typecheck
```

```bash
node scripts/check.mjs
```

## Licencia

[MIT](LICENSE) © [hiramgabriel1](https://github.com/hiramgabriel1). Úsalo, cámbialo y compártelo. Solo conserva el aviso de copyright.

---

<p align="center"><sub>Sátira hecha con datos públicos. Sin afiliación con GitHub. No es consejo médico.<br>Si los síntomas persisten, cierra la laptop.</sub></p>
