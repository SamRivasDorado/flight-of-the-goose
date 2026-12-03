/** Spanish for Projects, the project page, the notebook and Project settings (see es.ts). */
export const ES_PROJECTS: Record<string, string> = {
  // ---------- Projects page (cards and list)
  '{live} live · {done} done': '{live} en marcha · {done} terminados', Cards: 'Tarjetas', List: 'Lista',
  'Show completed|projects': 'Mostrar terminados', 'You are not part of any project yet.': 'Aún no formas parte de ningún proyecto.',
  'Fixed term': 'Con fecha de fin', '· the bar shows tasks done, the tick shows time elapsed': '· la barra muestra las tareas hechas y la marca, el tiempo transcurrido',
  'New fixed-term project': 'Nuevo proyecto con fecha de fin', '· support, internal work and anything without an end date': '· soporte, trabajo interno y todo lo que no tiene fecha de fin',
  'New ongoing project': 'Nuevo proyecto continuo', 'Completed|projects': 'Terminados', 'Completed|project': 'Terminado',
  '{n} completed project is hidden. Tick “Show completed” to see it.': 'Hay {n} proyecto terminado oculto. Marca «Mostrar terminados» para verlo.',
  '{n} completed projects are hidden. Tick “Show completed” to see them.': 'Hay {n} proyectos terminados ocultos. Marca «Mostrar terminados» para verlos.',
  'No owner': 'Sin responsable', Owner: 'Responsable', 'Next:': 'Siguiente:', 'No upcoming dated tasks': 'No hay próximas tareas con fecha',
  'Last activity: {when}': 'Última actividad: {when}', 'No activity yet': 'Aún sin actividad',
  '{pct}% of tasks done; the dashed mark is where the calendar says it should be ({el}% of the time has passed)':
    '{pct} % de las tareas hechas; la marca discontinua indica dónde debería estar según el calendario (ha pasado el {el} % del tiempo)',
  '{pct}% of tasks done': '{pct} % de las tareas hechas', '{n} day left': 'queda {n} día', '{n} days left': 'quedan {n} días',
  'ended {date}': 'terminó el {date}', 'No end date set': 'Sin fecha de fin',
  '{leg}: {n} task finished so far. This first leg sets the pace for the next quarter.': '{leg}: {n} tarea terminada por ahora. Esta primera etapa marca el ritmo del próximo trimestre.',
  '{leg}: {n} tasks finished so far. This first leg sets the pace for the next quarter.': '{leg}: {n} tareas terminadas por ahora. Esta primera etapa marca el ritmo del próximo trimestre.',
  '{leg}: {done} of {target} tasks finished last quarter. The dashed mark is where last quarter’s pace would be today.':
    '{leg}: {done} de las {target} tareas que se terminaron el trimestre pasado. La marca discontinua indica dónde estaría hoy con ese ritmo.',
  '{leg}: {n} task done, setting the pace': '{leg}: {n} tarea hecha, marca el ritmo', '{leg}: {n} tasks done, setting the pace': '{leg}: {n} tareas hechas, marcan el ritmo',
  '{leg}: {done} of {target} (last quarter’s pace)': '{leg}: {done} de {target} (el ritmo del trimestre pasado)', 'since {date}': 'desde {date}',
  open: 'abiertas', overdue: 'vencidas', 'hours logged': 'horas registradas',
  People: 'Personas', 'Tasks done': 'Tareas hechas', Open: 'Abiertas', 'Overdue|count': 'Vencidas', Hours: 'Horas', Ends: 'Termina',
  'Next due': 'Próximo vencimiento', 'Last activity': 'Última actividad', Columns: 'Columnas', '{n} of {m}': '{n} de {m}',
  'Project name always shows': 'El nombre del proyecto se muestra siempre',
  '{done} of {total} tasks done when it was paused': '{done} de {total} tareas hechas al ponerlo en pausa', '{done} of {total} tasks done': '{done} de {total} tareas hechas',
  Project: 'Proyecto', 'No projects match.': 'Ningún proyecto coincide.',

  // ---------- project status reasons (lib/projects.ts)
  'marked complete': 'marcado como terminado', 'paused in its settings': 'en pausa desde sus ajustes', 'set by hand in its settings': 'fijado a mano en sus ajustes',
  '{why} ({pct}% of tasks done, {el}% of the time gone)': '{why} ({pct} % de las tareas hechas, {el} % del tiempo transcurrido)',

  // ---------- project page and notebook
  'This project does not exist or is not visible to you.': 'Este proyecto no existe o no puedes verlo.', 'Back to Projects': 'Volver a Proyectos',
  'No dates set': 'Sin fechas', 'Running since {date}': 'En marcha desde {date}', '← All projects': '← Todos los proyectos',
  Reopen: 'Reabrir', 'Mark complete': 'Marcar como terminado', 'Project settings': 'Ajustes del proyecto',
  'One task in this project is still open.': 'Queda una tarea abierta en este proyecto.', '{n} tasks in this project are still open.': 'Quedan {n} tareas abiertas en este proyecto.',
  'Complete the project and that task': 'Terminar el proyecto y esa tarea', 'Complete the project and its {n} open tasks': 'Terminar el proyecto y sus {n} tareas abiertas',
  'Complete the project only': 'Terminar solo el proyecto',
  'The flight log starts when the project reaches its second quarter ({date} is the end of this one).': 'La bitácora de vuelo empieza cuando el proyecto llega a su segundo trimestre (este termina el {date}).',
  Notebook: 'Cuaderno', Board: 'Tablero', Calendar: 'Calendario',
  'Write something first.': 'Escribe algo primero.', 'New notebook entry': 'Nueva entrada del cuaderno',
  'What happened? Meeting notes, decisions, parameters, links. Each line can become a task later. Type @ to mention someone.':
    '¿Qué ha pasado? Notas de reuniones, decisiones, parámetros, enlaces. Cada línea puede convertirse después en una tarea. Escribe @ para mencionar a alguien.',
  'Entry date': 'Fecha de la entrada', 'Entry type': 'Tipo de entrada', 'Add entry': 'Añadir entrada', 'Entry text': 'Texto de la entrada', 'Save entry': 'Guardar entrada',
  'Edit entry': 'Editar entrada', 'Delete entry': 'Eliminar entrada', 'Delete this entry? Tasks made from it stay.': '¿Eliminar esta entrada? Las tareas creadas a partir de ella se mantienen.',
  'Task done': 'Tarea hecha', 'Make task': 'Convertir en tarea', '{n} comment': '{n} comentario', '{n} comments': '{n} comentarios', Comment: 'Comentar', hide: 'ocultar',
  'No entries match the search.': 'Ninguna entrada coincide con la búsqueda.',
  'No entries yet. The notebook keeps the story of the project: what was discussed, what was decided and why.':
    'Aún no hay entradas. El cuaderno guarda la historia del proyecto: qué se habló, qué se decidió y por qué.',
  'Open tasks': 'Tareas abiertas', None: 'Ninguna', 'All tasks': 'Todas las tareas', Decisions: 'Decisiones', 'Entries labelled Decision collect here.': 'Aquí se reúnen las entradas marcadas como Decisión.',

  // ---------- Project settings
  'Give the project a name.': 'Ponle un nombre al proyecto.', 'New project': 'Nuevo proyecto', 'e.g. Client X reservoir model': 'p. ej., Modelo de yacimiento del cliente X',
  'Paused: left out of the status counts until you resume it.': 'En pausa: no cuenta en los recuentos de estado hasta que lo reanudes.',
  'Done: the project is finished.': 'Terminado: el proyecto ha acabado.',
  'Set by hand: it stays as you choose until you switch back to Automatic.': 'Fijado a mano: se queda como lo elijas hasta que vuelvas a Automático.',
  Kind: 'Tipo', 'Has a start and an end date. Shows % done against time elapsed.': 'Tiene fecha de inicio y de fin. Muestra el % hecho frente al tiempo transcurrido.',
  'Support, internal work, anything without an end. Shows activity instead of % done.': 'Soporte, trabajo interno, todo lo que no tiene fin. Muestra la actividad en lugar del % hecho.',
  'Owner (project manager)': 'Responsable (lleva el proyecto)', Members: 'Personas', '(guest)': '(invitado)',
  'No one else in the workspace yet. Invite people from the Team tab.': 'Aún no hay nadie más en el espacio de trabajo. Invita a personas desde la pestaña Equipo.',
  'Part of goals': 'Objetivos a los que sirve', '· optional': '· opcional', 'No goals yet. They will be created in Strategy.': 'Aún no hay objetivos. Se crean en Estrategia.',
  'Shared with teams': 'Compartido con equipos', 'No teams yet. They will be created in the Team tab.': 'Aún no hay equipos. Se crean en la pestaña Equipo.',
  'Default dimensions': 'Dimensiones por defecto', 'How the image fits': 'Cómo encaja la imagen', 'Show whole image': 'Mostrar la imagen entera', 'Fill the square': 'Llenar el cuadrado',
  'The image replaces the symbol everywhere the project appears.': 'La imagen sustituye al símbolo en todos los sitios donde aparece el proyecto.',
  'A logo or photo instead of a symbol: PNG, JPG, GIF, WebP, SVG and more. The whole image is kept.': 'Un logotipo o una foto en lugar de un símbolo: PNG, JPG, GIF, WebP, SVG y más. Se conserva la imagen entera.',
  'Delete this project? Its tasks stay, without a project. Its notebook entries are deleted.': '¿Eliminar este proyecto? Sus tareas se quedan, sin proyecto. Las entradas de su cuaderno se eliminan.',
  'Members see the whole project: all its tasks and its notebook. Guests can look but not change anything.': 'Las personas del proyecto lo ven entero: todas sus tareas y su cuaderno. Las invitadas pueden mirar, pero no cambiar nada.',
  'Tick the goals this project supports. Leave all unticked if it stands on its own.': 'Marca los objetivos a los que sirve este proyecto. Déjalos todos sin marcar si va por libre.',
  'Everyone in a team you tick becomes a member, including people who join the team later.': 'Todas las personas de un equipo que marques entran en el proyecto, incluidas las que se unan al equipo más tarde.',
  'Tasks in this project inherit these values unless a task sets its own.': 'Las tareas de este proyecto heredan estos valores, salvo que una tarea tenga los suyos.',
  'Delete project': 'Eliminar proyecto', 'Create project': 'Crear proyecto',
};
