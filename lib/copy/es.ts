import type { Facts, NoteKey, VerdictKey, VerdictText } from "./types.ts";

const DAYS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const s = (n: number, one: string, many: string) => (n === 1 ? one : many);

const notes: Record<NoteKey, string> = {
  asleep: "Se durmió sobre el teclado.", lastTime: "No era la última vez.", final: "No era el final.",
  revert: "Arrepentimiento documentado.", please: "Rogar no compila.", selfTypo: "Se autodiagnosticó.",
  temp: "Lo temporal ya es permanente.", wip: "Sigue en progreso.", shout: "Baje la voz.",
  fix: "¿Qué arregló? No quiere decirlo.", vague: "Evasivo.", test: "El paciente experimenta consigo mismo.",
  first: "Todos empiezan así.", typo0: "Casi.", typo1: "Respire.", typo2: "Van tres.",
  late: "A las {v}. Nadie se lo pidió.", novel: "{v} letras. Esto es una novela.",
  short0: "Breve. Demasiado.", short1: "Ahorra tinta.", short2: "Letra de médico.",
};

const verdicts = (f: Facts): Record<VerdictKey, VerdictText> => {
  const day = DAYS[f.day];
  return {
    zero: { diagnosis: ["Paciente", "imagi-", "nario"], label: "contribuciones", finding: "Cero contribuciones visibles en todo el año.",
      recipe: ["Un commit en ayunas, sin compromiso.", "Si todo está en privado: confesarlo.", "Beber agua. Eso va muy bien."], prognosis: "Pronóstico: envidiable." },
    births: { diagnosis: ["Primer-", "commitis", "crónica"], label: "de un solo día", finding: `${f.born} repos nuevos. ${f.dead} no pasaron del primer día.`,
      recipe: ["Terminar 1 repo antes de abrir otro.", "No comprar dominios en ayunas.", "Visitar los repos viejos en domingo."], prognosis: "Pronóstico: abre otro repo el lunes." },
    gap: { diagnosis: ["Hiber-", "nación", "voluntaria"], label: "días sin pulso", finding: `${f.gap} días seguidos sin una sola contribución.`,
      recipe: ["Despertar con calma. Leer el diff.", "Recordar en qué rama estaba.", "Avisar al equipo que sigue con vida."], prognosis: "Pronóstico: vuelve con un framework nuevo." },
    restless: { diagnosis: ["Alergia", "al", "descanso"], label: "días libres", finding: `${f.free} ${s(f.free, "día libre", "días libres")} en todo el año.`,
      recipe: ["Vacaciones: 1 semana, vía oral.", "Mirar por la ventana 2 veces al día.", "Domingos: solo mirar el código."], prognosis: "Pronóstico: commit durante la siesta." },
    night: { diagnosis: ["Insomnio", "produc-", "tivo"], label: "de madrugada", finding: `${f.night} de sus commits recientes son de madrugada.`,
      recipe: ["Cerrar la laptop a las 23:00.", "El bug seguirá ahí mañana.", "Contar ovejas, no issues."], prognosis: "Pronóstico: deploy a las 03:40." },
    weekend: { diagnosis: ["Domingo-", "filia", "aguda"], label: "en fin de semana", finding: `${f.weekend} de su actividad cae en fin de semana.`,
      recipe: ["Salir a la calle 1 vez por semana.", "Sábado: tocar pasto, vía tópica.", "Lunes: fingir que descansó."], prognosis: "Pronóstico: trabaja también el puente." },
    weekday: { diagnosis: [day[0].toUpperCase() + day.slice(1), "agudo", "recurrente"], label: `en ${day}`, finding: `${f.dayShare} de su año ocurrió en ${day}.`,
      recipe: [`Repartir el ${day} en toda la semana.`, "Calentar antes de empezar.", "Probar con otro día. Hay seis."], prognosis: `Pronóstico: recae el próximo ${day}.` },
    repos: { diagnosis: ["Repositis", "múltiple", "severa"], label: "repos públicos", finding: `${f.repos} repos públicos. Alguien los tiene que cuidar.`,
      recipe: ["Archivar 1 repo cada noche.", "Adoptar un hobby sin README.", "Contar repos solo para dormir."], prognosis: "Pronóstico: esto ya es otro repo." },
    repeat: { diagnosis: ["Copia-", "pegosis", "verbal"], label: "mensajes iguales", finding: `Escribió «${f.repeatMsg}» ${f.repeatN} veces.`,
      recipe: ["Un mensaje distinto cada 8 horas.", "Verbos nuevos: 2 por semana.", "Explicar el porqué, en gotas."], prognosis: "Pronóstico: el mismo de siempre." },
    fixes: { diagnosis: ["Fixosis", "compul-", "siva"], label: "son fixes", finding: `${f.fixes} de sus commits recientes arreglan algo.`,
      recipe: ["Probar antes de subir.", "Un test al día, con el desayuno.", "Respirar entre fix y fix."], prognosis: "Pronóstico: fix del fix del fix." },
    readme: { diagnosis: ["Readmitis", "decora-", "tiva"], label: "al README", finding: `${f.readmes} commits recientes fueron para el README.`,
      recipe: ["README: una edición cada 8 horas.", "Máximo 3 badges por repo.", "Agregar código, si lo tolera."], prognosis: "Pronóstico: cambia el logo otra vez." },
    fever: { diagnosis: ["Fiebre", "de un", "solo día"], label: "en un día", finding: `${f.max} contribuciones el ${f.peakDate}. Luego, calma.`,
      recipe: ["Bajar la dosis a 20 al día.", "No codear con fiebre.", "Guardar algo para mañana."], prognosis: "Pronóstico: otro pico sin aviso." },
    secret: { diagnosis: ["Secretitis", "laboral", "severa"], label: "commits públicos", finding: `${f.total} contribuciones. Casi ningún commit a la vista.`,
      recipe: ["Liberar 1 repo, aunque dé pena.", "Hablar de su trabajo sin NDA.", "Un gist al mes, vía pública."], prognosis: "Pronóstico: no puede comentarlo." },
    low: { diagnosis: ["Commit-", "penia", "leve"], label: "contribuciones", finding: `${f.total} ${f.total === "1" ? "contribución" : "contribuciones"} en 365 días. Se cuida mucho.`,
      recipe: ["Un commit después de cada comida.", "Abrir el editor, aunque sea a mirar.", "Sin prisa. Esto no es una carrera."], prognosis: "Pronóstico: vive más que todos." },
    common: { diagnosis: ["Commitis", "común"], label: "contribuciones", finding: `${f.total} contribuciones, sin complicaciones raras.`,
      recipe: ["Seguir igual, con más pausas.", "Estirar la espalda cada hora.", "Cerrar 3 pestañas al día."], prognosis: "Pronóstico: sobrevive otro año." },
  };
};

export const es = {
  locale: "es-MX",
  days: DAYS,
  months: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"],
  title: "Commitis: tu 2026 en GitHub, con diagnóstico",
  description: "Leemos tu año en GitHub y te entregamos un expediente clínico. Con receta.",
  noJob: "No declarada",
  statNames: { total: "contribuciones", active: "días activos", streak: "días seguidos", free: "días libres", repos: "repos públicos" },
  notes, verdicts,

  nav: { outbreak: "Brote", patients: "Pacientes" },
  hero: {
    lines: ["Tu año", "en código", "pide un", "diagnóstico."],
    lead: "Leemos tus commits de 2026 y te entregamos un expediente clínico. Con receta.",
    sheets: [
      { head: "Diagnóstico", big: "Primer-\ncommitis\ncrónica", text: "Se contagia al ver un dominio libre." },
      { head: "Urgencias", big: "20", text: "fixes en 3 horas para meter Prisma en un Docker." },
      { head: "Alergias", big: "34", text: "minutos duró la relación con Clerk." },
      { head: "Conducta repetitiva", big: "×7", text: "el mismo README en 10 minutos." },
      { head: "Antecedentes", big: "22", text: "repos nuevos. 17 no pasaron del primer día." },
    ],
  },
  admit: {
    label: "Usuario de GitHub", placeholder: "tu-usuario", button: "Diagnosticar", working: "Examinando", stamp: "Ingresado",
    hint: "Sin login, solo datos públicos. ¿Solo miras? Abre a", or: " o ",
    messages: {
      loading: "Leyendo signos vitales…",
      ok: "Expediente listo.",
      missing: "Sin pulso: ese usuario no existe en GitHub.",
      org: "Eso es una organización. Solo atendemos personas.",
      busy: "GitHub no respondió o llegamos a su límite. Intenta en unos minutos.",
      invalid: "Ese no parece un usuario de GitHub. Usa letras, números y guiones.",
    },
  },
  tape: "Commits reales del paciente cero",
  symptoms: {
    fixes: "fixes en 3 horas", fixesText: "Sábado 20 de junio. El paciente intenta meter Prisma en un Docker. Nadie lo detiene.",
    minutes: "minutos duró la relación",
    readme: "veces el mismo README", readmeText: "Diez minutos. Un solo archivo. Recayó el 27 de diciembre con cinco ediciones más.",
  },
  outbreak: {
    title: "Es contagioso", lead: (cities: number) => `casos en ${cities} ciudades. Gira el planeta o toca un foco para ver qué tienen.`,
    feed: "Últimos casos", sample: "Datos de muestra. Ningún caso es una persona real.", globe: "Planeta con los focos del brote en 12 ciudades",
    cities: ["Ciudad de México", "Bogotá", "Buenos Aires", "São Paulo", "Madrid", "Lagos", "Nairobi", "Berlín", "Bangalore", "Yakarta", "Tokio", "San Francisco"],
    // Mismo orden que CASES en lib/outbreak.ts.
    cases: [
      ["Primercommitis", "Abrió un repo. Ya compró el dominio."],
      ["Readmitis", "Doce ediciones. Cero código."],
      ["Fiebre de viernes", "Deploy a las 17:58."],
      ["Fix compulsivo", "fix, fix 2, fix ahora sí."],
      ["Insomnio de merge", "Conflicto resuelto a las 04:12."],
      ["Rebranditis", "Tercer logo. Primer usuario pendiente."],
      ["Forkeo nervioso", "Nueve forks sin abrir."],
      ["Dependencia aguda", "Instaló 812 paquetes para un botón."],
      ["Force push", "La rama main está en observación."],
      ["Refactoritis", "Todo cambió. Nada es distinto."],
      ["Amnesia de .env", "Funciona en su máquina."],
      ["WIP permanente", "Rama abierta desde marzo."],
    ],
  },
  archive: {
    title: "Pacientes del archivo", lead: "Expedientes hechos con su actividad pública. El trazo de cada carpeta son sus 365 días reales.",
    vacant: "Este hueco es para tu expediente", vacantText: "Deja tu username en recepción",
  },
  last: "El primer paso es dar tu username.",
  legal: "Sátira hecha con datos públicos de GitHub. Los pacientes del archivo son una foto del 31 de diciembre de 2026. Sin afiliación con GitHub. No es consejo médico.",
  back: "Volver a recepción",
  lost: { title: "Sin pulso.", text: "Ese usuario no existe en GitHub, o es una organización.", action: "Probar con otro usuario" },
  full: { title: "Sala llena.", text: "GitHub no respondió o llegamos a su límite de consultas. Intenta en unos minutos.", action: "Intentar de nuevo" },

  story: {
    tab: "Letra", cover: ["Expediente", "clínico", "2026"], patient: "Paciente", job: "Ocupación", repos: "Repos", counting: "y contando",
    admitted: "Ingresó", walkedIn: "por su propio pie", visiting: "de visita", stamp: ["Confidencial", "(es público)"],
    sheet: "Hoja", prev: "Hoja anterior", next: "Hoja siguiente", pause: "Pausar", resume: "Reanudar", close: "Cerrar expediente",
    download: "Descargar diagnóstico", again: "Repetir", file: "diagnostico", diagnosis: "Diagnóstico", recipe: "Receta", credit: "Hecho con datos públicos de GitHub",
    folio: {
      blood: "Análisis de sangre", births: "Antecedentes", cardio: "Electrocardiograma", burst: "Ingreso a urgencias", fever: "Temperatura", allergy: "Alergias",
      clock: "Reloj biológico", week: "Ritmo semanal", repeat: "Conducta repetitiva", streak: "Resistencia", notes: "Prueba de escritura",
    },
    cardio: {
      title: "Tu corazón en 365 días",
      alt: (max: number, date: string) => `Contribuciones por día en 2026. Pico de ${max} el ${date}.`, altEmpty: "Sin contribuciones en 2026.",
      days: "días", flat: (from: string, to: string) => `sin pulso, del ${from} al ${to}.`,
      hiram: "Se le dio por muerto. Volvió con Java.", waiting: "Seguimos esperando.", back: "Regresó como si nada.",
    },
    blood: {
      title: "Tipo de sangre:", unknown: "Tipo de sangre: desconocido", repos: (n: number) => `${n} ${s(n, "repo", "repos")}`,
      noSample: "Sin muestra", noSampleText: "El laboratorio pide otra.",
      foot: { none: "No sangra código. Curioso.", many: "Donante universal de sintaxis.", some: "Mezcla estable, por ahora.", one: "Pureza sospechosa." },
    },
    births: {
      none: "repos nuevos en todo el año. Un caso raro de autocontrol.", blank: "Sin nacimientos que registrar", noneFoot: "El comité quiere estudiarlo.",
      text: (n: number, dead: number) => `${s(n, "repo nuevo", "repos nuevos")} en un año. ${dead ? `${dead} no ${s(dead, "recibió", "recibieron")} otro push después del primer día.` : "Y todos siguen con vida."}`,
      more: (n: number) => `Y ${n} más en la sala de espera.`, most: "Nacen sanos. Nadie los visita.", some: "Descansen en public.", alive: "Familia numerosa y bien atendida.",
    },
    burst: {
      text: (date: string, day: string, repo: string) => `commits en 3 horas. ${date}, ${day}. Culpable: ${repo}.`,
      hot: "«Ya casi», insiste el paciente.", mild: "Llegó caminando. Salió en camilla.",
      hiram: "fixes en 3 horas para meter Prisma en un Docker. 20 de junio, sábado.",
    },
    fever: {
      text: (n: number, date: string, day: string) => `${s(n, "contribución", "contribuciones")} en un día. Fue el ${date}, ${day}.`, none: "contribuciones en su mejor día. Temperatura ambiente.",
      marks: ["Delirio", "Fiebre", "Tibio", "Sano"], hot: "Se recomienda alejarlo del teclado.", warm: "Nada que un fin de semana no cure.", cold: "Mano fría, repositorio tranquilo.",
    },
    clock: {
      title: "Hora crítica:", alt: (h: number, n: number) => `Commits por hora. La más activa es a las ${h}:00, con ${n}.`, text: (n: number, of: number) => `${n} de sus últimos ${of} commits públicos.`,
      foot: ["El paciente jura que duerme.", "Madruga. Sin causa aparente.", "Horario de oficina. Preocupante.", "Justo a la hora de comer.", "Cuando ya se iba a ir.", "Un commit y ya. Dijo."],
    },
    week: {
      title: (day: string) => `Los síntomas empeoran en ${day}`, none: "Asintomático los siete días", noneFoot: "Así da gusto.",
      weekend: "¿Y el descanso? Bien, gracias.", calm: (day: string) => `El ${day}, en cambio, ni se nota.`, all: "Ningún día se salva.",
    },
    repeat: { title: (n: number) => `${n} veces el mismo mensaje`, date: (d: number, month: string) => `${d} ${month}`, many: "Ya ni lo piensa. Es reflejo.", few: "La creatividad quedó en el código." },
    streak: {
      title: (n: number) => `${s(n, "día seguido", "días seguidos")} sin soltar el teclado`, alt: (n: number) => `${n} días activos en 2026`,
      long: "Conducta compulsiva. No interrumpir.", week: "Aguantó más de una semana.", short: "Recuperación rapidísima.", none: "Control total de sus impulsos.",
    },
    notes: "Escriba un commit, por favor",
    hiram: {
      clerkIn: "23 de abril, 11:08", clerkOut: "23 de abril, 11:42", clerk: "minutos duró la relación", clerkFoot: "Reacción inmediata. Evitar SDKs de auth antes de comer.",
      readme: "7 veces el mismo README en 10 minutos", readmeFoot: "Recayó el 27 de diciembre. Cinco más.",
      typos: "Escribe «endpoint», por favor", typoNotes: ["Casi.", "Respire.", "Lo subió dos veces.", "Ni siquiera era endpoint.", "Por fin, honestidad."],
    },
  },
};
/** El español define la forma; cualquier otro idioma tiene que cubrirla completa. */
export type Copy = typeof es;
