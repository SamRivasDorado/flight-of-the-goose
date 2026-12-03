/** Spanish for the Data window, images, error pages, the prototype badge and messages from the app's library (see es.ts). */
export const ES_MISC: Record<string, string> = {
  // ---------- Data window
  'Reading…': 'Leyendo…', 'Importing…': 'Importando…', 'Restoring…': 'Restaurando…',
  'No goals, projects or tasks were found in the chosen files. Check that the header row is the first filled row.': 'No se han encontrado objetivos, proyectos ni tareas en los archivos elegidos. Comprueba que la fila de encabezados es la primera fila con datos.',
  '{name} (restored)': '{name} (restaurado)', 'Give the new workspace a name.': 'Ponle un nombre al nuevo espacio de trabajo.',
  'Restored as “{name}”.': 'Restaurado como «{name}».', '{n} person from the backup was not added: {names}.': 'No se ha añadido {n} persona de la copia: {names}.',
  '{n} people from the backup were not added: {names}.': 'No se han añadido {n} personas de la copia: {names}.',
  'Invite them from the Team page if you want them here; their tasks are unassigned for now.': 'Invítalas desde la página Equipo si las quieres aquí; por ahora sus tareas se quedan sin responsable.',
  '{n} new': '{n} nuevos', '{n} updated': '{n} actualizados', '{n} unchanged': '{n} sin cambios', 'no changes': 'sin cambios', Data: 'Datos',
  'Everything in {workspace} is saved as you work. Use this window to take a copy out, or to bring goals, projects and tasks in from Excel.':
    'Todo lo de {workspace} se guarda mientras trabajas. Usa esta ventana para sacar una copia o para traer objetivos, proyectos y tareas desde Excel.',
  'Export goals, projects and tasks': 'Exportar objetivos, proyectos y tareas',
  'One table each. Edit them in Excel and import them back: every row keeps its ID, so your changes update the right items. Columns marked “calculated” are for reading only.':
    'Una tabla para cada uno. Edítalas en Excel y vuelve a importarlas: cada fila conserva su ID, así que tus cambios actualizan los elementos correctos. Las columnas marcadas como «calculado» son solo de lectura.',
  'Excel workbook (.xlsx)': 'Libro de Excel (.xlsx)', 'Goals, Projects and Tasks sheets, plus a Read me': 'Hojas de Objetivos, Proyectos y Tareas, y una hoja Léeme',
  'CSV files:': 'Archivos CSV:', 'CSV separator': 'Separador CSV', Comma: 'Coma', Semicolon: 'Punto y coma',
  'Use Semicolon if Excel opens the CSV with everything in one column (common when Excel is set to Spanish or another European format).':
    'Usa Punto y coma si Excel abre el CSV con todo en una sola columna (habitual cuando Excel está en español u otro formato europeo).',
  'Import from Excel or CSV': 'Importar desde Excel o CSV',
  'Choose an exported workbook, or one to three CSV files. You see what will change first; nothing is saved until you press Import. Importing adds and updates; it never deletes.':
    'Elige un libro exportado o de uno a tres archivos CSV. Primero ves qué va a cambiar; no se guarda nada hasta que pulsas Importar. Importar añade y actualiza; nunca borra.',
  'Choose files': 'Elegir archivos', 'not in the file': 'no está en el archivo', '{n} note about this file': '{n} nota sobre este archivo', '{n} notes about this file': '{n} notas sobre este archivo',
  Import: 'Importar', 'Imported.': 'Importado.', 'Goals: {goals} · Projects: {projects} · Tasks: {tasks}': 'Objetivos: {goals} · Proyectos: {projects} · Tareas: {tasks}',
  '{n} row could not be saved; see the notes below.': 'No se ha podido guardar {n} fila; mira las notas de abajo.', '{n} rows could not be saved; see the notes below.': 'No se han podido guardar {n} filas; mira las notas de abajo.',
  '{n} note': '{n} nota', '{n} notes': '{n} notas', 'Full backup': 'Copia de seguridad completa',
  'Everything in {workspace} as one file: goals, projects, tasks, subtasks, notebooks, dimensions, teams and who is in them. Keep it somewhere safe. A backup is restored as a new workspace, so it never overwrites anything.':
    'Todo lo de {workspace} en un solo archivo: objetivos, proyectos, tareas, subtareas, cuadernos, dimensiones, equipos y quién está en ellos. Guárdalo en un lugar seguro. Una copia se restaura como un espacio de trabajo nuevo, así que nunca sobrescribe nada.',
  'Download backup (.json)': 'Descargar copia de seguridad (.json)', 'Restore a backup…': 'Restaurar una copia…', 'Backup of {name}, saved {date}:': 'Copia de {name}, guardada el {date}:',
  empty: 'vacía', 'Name of the new workspace': 'Nombre del nuevo espacio de trabajo', 'You will be its admin.': 'Lo administrarás tú.',
  'Other people in the backup are not added, because adding them would invite them; their projects and goals become yours and their tasks are left unassigned.':
    'Las demás personas de la copia no se añaden, porque añadirlas las invitaría; sus proyectos y objetivos pasan a ser tuyos y sus tareas se quedan sin responsable.',
  'Restore as a new workspace': 'Restaurar como un espacio de trabajo nuevo',
  goal: 'objetivo', goals: 'objetivos', project: 'proyecto', projects: 'proyectos', task: 'tarea', tasks: 'tareas', 'notebook entry': 'entrada del cuaderno', 'notebook entries': 'entradas del cuaderno',
  comment: 'comentario', comments: 'comentarios', dimension: 'dimensión', dimensions: 'dimensiones',
  'This file is not a Goose backup. Choose the .json file that Download backup saved.': 'Este archivo no es una copia de seguridad de Goose. Elige el archivo .json que guardó Descargar copia de seguridad.',
  'This backup comes from a newer version of Goose. Reload the page and try again.': 'Esta copia viene de una versión más nueva de Goose. Recarga la página y vuelve a probar.',

  // ---------- import notes and restore steps (lib/transfer.ts)
  '“{name}” is an old Excel file (.xls). Save it as .xlsx or CSV in Excel, then choose it again.': '«{name}» es un archivo de Excel antiguo (.xls). Guárdalo como .xlsx o CSV en Excel y vuelve a elegirlo.',
  'Sheet “{name}” was skipped: it does not look like goals, projects or tasks.': 'Se ha saltado la hoja «{name}»: no parece de objetivos, proyectos ni tareas.',
  'File “{name}” was skipped: it does not look like goals, projects or tasks.': 'Se ha saltado el archivo «{name}»: no parece de objetivos, proyectos ni tareas.',
  '{sheet}: ignored column {cols}. Add a dimension with that name first if you want to import it.': '{sheet}: se ha ignorado la columna {cols}. Si quieres importarla, añade antes una dimensión con ese nombre.',
  '{sheet}: ignored columns {cols}. Add a dimension with that name first if you want to import it.': '{sheet}: se han ignorado las columnas {cols}. Si quieres importarlas, añade antes dimensiones con esos nombres.',
  '“{name}” could not be read.': 'No se ha podido leer «{name}».',
  '{who}: “{value}” in {column} is not a date, so it was left empty.': '{who}: «{value}» en {column} no es una fecha, así que se ha dejado vacío.',
  '{what} could not be saved: {reason}': '{what}: no se ha podido guardar ({reason})',
  '{who}: nobody called “{name}” in this workspace, so it was left empty.': '{who}: no hay nadie llamado «{name}» en este espacio de trabajo, así que se ha dejado vacío.',
  'Added “{label}” as a new {dimension} option.': 'Se ha añadido «{label}» como nueva opción de {dimension}.',
  'Project “{name}” is fixed term but has no end date.': 'El proyecto «{name}» tiene fecha de fin, pero no está puesta.',
  'Project “{name}”: no team called “{team}”.': 'Proyecto «{name}»: no hay ningún equipo llamado «{team}».',
  'Goal “{name}” ends before it starts, so its end date was cleared.': 'El objetivo «{name}» termina antes de empezar, así que se ha quitado su fecha de fin.',
  'Goal “{name}”: unknown status “{status}”.': 'Objetivo «{name}»: estado desconocido «{status}».',
  'Goal “{name}”: no project called “{project}”.': 'Objetivo «{name}»: no hay ningún proyecto llamado «{project}».',
  'Goal “{name}”: short name shortened to “{tag}” (up to 8 characters).': 'Objetivo «{name}»: el nombre corto se ha acortado a «{tag}» (hasta 8 caracteres).',
  'Goal “{name}”: no parent goal called “{parent}”, so it stays top-level.': 'Objetivo «{name}»: no hay ningún objetivo padre llamado «{parent}», así que se queda como objetivo principal.',
  'Goal “{name}”: “{parent}” is itself a sub-goal; sub-goals can only sit under a top-level goal.': 'Objetivo «{name}»: «{parent}» ya es un subobjetivo; los subobjetivos solo pueden ir bajo un objetivo principal.',
  'Goal “{name}” has sub-goals of its own, so it cannot become a sub-goal.': 'El objetivo «{name}» tiene sus propios subobjetivos, así que no puede ser un subobjetivo.',
  'Created project “{project}” (used by task “{task}”).': 'Se ha creado el proyecto «{project}» (lo usa la tarea «{task}»).',
  'Task “{name}”: no goal called “{goal}”, so it was not linked.': 'Tarea «{name}»: no hay ningún objetivo llamado «{goal}», así que no se ha vinculado.',
  'Task “{name}”: hours “{hours}” is not a number.': 'Tarea «{name}»: las horas «{hours}» no son un número.',
  'Project “{name}”': 'Proyecto «{name}»', 'Goal “{name}”': 'Objetivo «{name}»', 'Task “{name}”': 'Tarea «{name}»',
  'Creating the workspace': 'Creando el espacio de trabajo', 'Teams and projects': 'Equipos y proyectos', Notebooks: 'Cuadernos', '{name} wrote: {text}': '{name} escribió: {text}',

  // ---------- images, errors, weather
  'Preparing…': 'Preparando…', 'Replace image': 'Cambiar la imagen', 'Use your own image': 'Usar tu propia imagen', 'Remove image': 'Quitar la imagen',
  'This picture is too large (over 15 MB).': 'Esta imagen es demasiado grande (más de 15 MB).', 'This picture could not be converted.': 'No se ha podido convertir esta imagen.',
  'Images need a one-time database update first (see the instructions from Claude).': 'Para las imágenes hace falta antes una actualización única de la base de datos (consulta las instrucciones de Claude).',
  'The image could not be uploaded: {reason}': 'No se ha podido subir la imagen: {reason}',
  'Something went wrong on this page.': 'Algo ha fallado en esta página.', 'Your work is safe. Try again, or open another page from the menu.': 'Tu trabajo está a salvo. Vuelve a probar o abre otra página desde el menú.',
  'Reload the page': 'Recargar la página', 'Could not open your workspace: {reason}': 'No se ha podido abrir tu espacio de trabajo: {reason}',
  'clear skies': 'cielo despejado', 'clouds gathering': 'se acercan nubes', stormy: 'tormenta', 'landed at sunset': 'aterrizado al atardecer', 'still and misty': 'quieto y con niebla',

  // ---------- messages from the app's library
  'Someone with that email is already in this workspace.': 'Ya hay alguien con ese correo en este espacio de trabajo.',
  'Offering help needs a one-time database update first.': 'Para ofrecer ayuda hace falta antes una actualización única de la base de datos.', 'You already offered to help with this task.': 'Ya te has ofrecido a ayudar con esta tarea.',
  'Sent. It should arrive within a minute; check the spam folder if it does not.': 'Enviado. Debería llegar en menos de un minuto; si no, mira en la carpeta de spam.',
  'A test email was sent less than a minute ago. Give it a moment.': 'Se envió un correo de prueba hace menos de un minuto. Espera un momento.',
  'Goose cannot send emails yet: the email service is not connected.': 'Goose aún no puede enviar correos: el servicio de correo no está conectado.',
  'This is the prototype, so no email is sent. “See an example” shows what it looks like.': 'Esto es el prototipo, así que no se envía ningún correo. «Ver un ejemplo» muestra cómo es.',
  'That link did not work. Please ask for a new one.': 'Ese enlace no ha funcionado. Pide uno nuevo.',
  'That link has expired or was already used. Some email programs open links to check them, which uses them up. Please ask for a new one and open it right away.':
    'Ese enlace ha caducado o ya se usó. Algunos programas de correo abren los enlaces para comprobarlos, y eso los gasta. Pide uno nuevo y ábrelo enseguida.',

  // ---------- Help panel frame (the topics themselves are in components/HelpEs.tsx)
  'Close help': 'Cerrar la ayuda', 'Help topics': 'Temas de ayuda', 'Open {page}': 'Abrir {page}',

  // ---------- the example email (Your profile → Emails → See an example)
  'A colleague': 'Una compañera', 'Draft the client report': 'Redactar el informe para el cliente', 'Client study': 'Estudio para cliente',
  '@you could you check the figures before Friday?': '@tú, ¿podrías revisar las cifras antes del viernes?', 'Update the project plan': 'Actualizar el plan del proyecto',
  'Send the invoice': 'Enviar la factura', 'Admin|work': 'Administración', 'Example email': 'Correo de ejemplo', 'Putting it together…': 'Preparándolo…',
  'Built from your latest notifications and your tasks due tomorrow, with the emails you chose.': 'Hecho con tus últimos avisos y tus tareas que vencen mañana, con los correos que has elegido.',
  'Nothing to show from your own work yet, so this uses made-up tasks.': 'Aún no hay nada de tu propio trabajo que mostrar, así que usa tareas inventadas.',
  'Sent from {address}.': 'Enviado desde {address}.', Subject: 'Asunto',

  // ---------- prototype badge
  'Prototype: sample data': 'Prototipo: datos de ejemplo', 'About this prototype': 'Sobre este prototipo', Prototype: 'Prototipo',
  'The same Goose as the live app, with sample data kept in this browser. Nothing you do here reaches the live Goose.': 'El mismo Goose que la aplicación real, con datos de ejemplo guardados en este navegador. Nada de lo que hagas aquí llega al Goose real.',
  'One goose': 'Un ganso', 'The V': 'La V', 'Start again from the sample data?': '¿Empezar de nuevo con los datos de ejemplo?', Reset: 'Restablecer', 'Reset sample data': 'Restablecer datos de ejemplo',
};
