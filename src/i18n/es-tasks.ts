/** Spanish for Tasks, the task panel, repeating tasks, comments, the bell, offers of help, the Lens and Dimensions (see es.ts). */
export const ES_TASKS: Record<string, string> = {
  // ---------- Tasks page
  '{open} open · {done} done': '{open} abiertas · {done} hechas', 'Search: {q}': 'Búsqueda: {q}', 'From Insights: {title}': 'Desde Análisis: {title}',
  'Back to Insights': 'Volver a Análisis', 'Show all tasks': 'Mostrar todas las tareas', '{level} priority': 'Prioridad {level}', 'No {dimension}': 'Sin {dimension}',
  'No goal': 'Sin objetivo', 'Overdue|group': 'Vencidas', 'Next 7 days': 'Próximos 7 días', Later: 'Más adelante', 'No due date': 'Sin fecha de vencimiento',
  'Group by': 'Agrupar por', 'Due date': 'Fecha de vencimiento', Filled: 'Relleno', 'value set on the task itself': 'valor puesto en la propia tarea', Dashed: 'Discontinuo',
  'inherited from the project’s default; set a value on the task to override it': 'heredado del valor por defecto del proyecto; pon un valor en la tarea para cambiarlo',
  Name: 'Nombre', Assignee: 'Responsable', Time: 'Tiempo', 'No open tasks match.': 'Ninguna tarea abierta coincide.', 'No tasks yet. Add one below.': 'Aún no hay tareas. Añade una abajo.',
  'Add a task and press Enter': 'Escribe una tarea y pulsa Intro', 'Quick add task': 'Añadir tarea rápida',
  'Mark incomplete': 'Marcar como no hecha', 'Mark complete|task': 'Marcar como hecha', 'Completed|task': 'Hecha',
  'Goal of {task}': 'Objetivo de {task}', 'this task': 'esta tarea', 'Project of {task}': 'Proyecto de {task}', '(from project)': '(del proyecto)', h: 'h',
  '{dimension} of {task}': '{dimension} de {task}', 'Click to change': 'Haz clic para cambiar', 'Done|column': 'Hechas',
  'Tick “Show completed” to see finished tasks.': 'Marca «Mostrar hechas» para ver las tareas terminadas.', 'Add task': 'Añadir tarea',
  '{name} is away': '{name} está ausente', 'The assignee': 'La persona responsable', 'Copied “{task}” to {day}.': 'Copiada «{task}» al {day}.',
  '{rule}. This one is created when the one before it is done.': '{rule}. Esta se crea cuando se termina la anterior.',
  'Previous month': 'Mes anterior', 'Next month': 'Mes siguiente', 'Holidays shown in the calendar': 'Festivos que se muestran en el calendario', Holidays: 'Festivos',
  'When you drag a task to another day': 'Cuando arrastras una tarea a otro día', 'Ask to move or copy': 'Preguntar si mover o copiar', 'Week starts on': 'La semana empieza el',
  'Moved “{task}” to {day}.': 'Movida «{task}» al {day}.', 'Away: {names}': 'Ausentes: {names}', 'Add task on {date}': 'Añadir tarea el {date}', '+{n} more': '+{n} más',
  'Move or copy task': 'Mover o copiar la tarea', '“{task}” to {day}': '«{task}» al {day}', 'Move here': 'Mover aquí', 'Copy here': 'Copiar aquí', Close: 'Cerrar',
  'A copy is a new open task with the same project, goal, dimensions and subtasks. Tip: hold Alt while dropping to copy straight away.':
    'Una copia es una tarea abierta nueva con el mismo proyecto, objetivo, dimensiones y subtareas. Truco: mantén pulsada Alt al soltar para copiar directamente.',

  // ---------- task panel
  'Give the task a name.': 'Ponle un nombre a la tarea.', 'Press Create task to save it, or Cancel to discard it.': 'Pulsa Crear tarea para guardarla o Cancelar para descartarla.',
  'Task details': 'Detalles de la tarea', 'This task no longer exists or is not visible to you.': 'Esta tarea ya no existe o no puedes verla.',
  'Delete task': 'Eliminar tarea', 'Delete this task and its subtasks?': '¿Eliminar esta tarea y sus subtareas?', 'Task name': 'Nombre de la tarea', Description: 'Descripción',
  'Context, links, decisions. Type @ to mention someone.': 'Contexto, enlaces, decisiones. Escribe @ para mencionar a alguien.',
  Subtasks: 'Subtareas', 'Toggle subtask': 'Marcar o desmarcar la subtarea', 'Remove subtask': 'Quitar la subtarea', 'Add a subtask and press Enter': 'Escribe una subtarea y pulsa Intro', 'Add subtask': 'Añadir subtarea',
  Comments: 'Comentarios', 'None|goal': 'Ninguno', 'No goals yet': 'Aún no hay objetivos', 'Nobody yet': 'Nadie aún', Collaborators: 'Colaboradores',
  'Invite people from Team to add them here.': 'Invita a personas desde Equipo para añadirlas aquí.', 'Time spent': 'Tiempo dedicado', hours: 'horas',
  'Created {when}': 'Creada {when}', 'completed {when}': 'hecha {when}', 'Creating…': 'Creando…', 'Create task': 'Crear tarea', 'Save and close': 'Guardar y cerrar',
  'Changes save as you go': 'Los cambios se guardan sobre la marcha', Dimensions: 'Dimensiones',

  // ---------- repeating tasks
  Repeat: 'Repetir', 'Doesn’t repeat': 'No se repite', 'Custom…': 'Personalizado…', 'Change how it repeats': 'Cambiar cómo se repite',
  'Completed: the next one is in your tasks.': 'Hecha: la siguiente ya está en tus tareas.', 'Completed: this was the last one.': 'Hecha: era la última.',
  'When this is done, the next one is created, due {date}.': 'Cuando esté hecha, se creará la siguiente, con vencimiento el {date}.',
  'This is the last one: no more will be created.': 'Es la última: no se crearán más.', 'Choose the date it stops.': 'Elige la fecha en que termina.',
  day: 'día', days: 'días', 'weekday (Mon–Fri)': 'día laborable (lun–vie)', week: 'semana', weeks: 'semanas', month: 'mes', months: 'meses', year: 'año', years: 'años',
  Every: 'Cada', 'Every how many': 'Cada cuántos', Unit: 'Unidad', 'On|weekdays': 'Los días', 'On day': 'El día',
  'In shorter months, days after the last one fall on the last day.': 'En los meses más cortos, los días que no existen pasan al último día del mes.',
  'Count from': 'Contar desde', 'The due date: a fixed schedule, whenever it is done': 'La fecha de vencimiento: un calendario fijo, se haga cuando se haga',
  'The day it is done: for example, two weeks after the last one': 'El día en que se hace: por ejemplo, dos semanas después de la anterior',
  Never: 'Nunca', 'On|date': 'El', 'Ends on': 'Termina el', After: 'Después de', 'How many times': 'Cuántas veces', 'times, this one included': 'veces, incluida esta',
  'Every day': 'Cada día', 'Every {n} days': 'Cada {n} días', 'Every week': 'Cada semana', 'Every {n} weeks': 'Cada {n} semanas',
  'Every month': 'Cada mes', 'Every {n} months': 'Cada {n} meses', 'Every year': 'Cada año', 'Every {n} years': 'Cada {n} años',
  'Every weekday (Mon–Fri)': 'Cada día laborable (lun–vie)', '{every} on {days}': '{every}: {days}', '{every} on the {nth}': '{every}, el día {nth}', '{every} on {date}': '{every}, el {date}',
  ', counted from when it is done': ', contando desde que se hace', ', until {date}': ', hasta el {date}', ', this is the last one': ', esta es la última', ', this one and {n} more': ', esta y {n} más',
  'Every week on {day}': 'Cada semana, el {day}', 'Every 2 weeks on {day}': 'Cada 2 semanas, el {day}', 'Every month on the {nth}': 'Cada mes, el día {nth}', 'Every year on {date}': 'Cada año, el {date}',

  // ---------- comments and mentions
  'today {time}': 'hoy {time}', 'yesterday {time}': 'ayer {time}',
  'Solo mode is on, so there is nobody else to mention. Switch it off in Your profile to work with others.': 'El modo individual está activado, así que no hay nadie más a quien mencionar. Desactívalo en Tu perfil para trabajar con otras personas.',
  'Nobody else is in this workspace yet. Invite people from the Team page to mention them.': 'Aún no hay nadie más en este espacio. Invita a personas desde la página Equipo para mencionarlas.',
  'Nobody here is called “{q}”.': 'Aquí no hay nadie que se llame «{q}».', 'Mention someone': 'Mencionar a alguien', 'Write a comment': 'Escribe un comentario',
  'Write a comment. Type @ to mention someone.': 'Escribe un comentario. Escribe @ para mencionar a alguien.', 'Ctrl or ⌘ + Enter to send': 'Ctrl o ⌘ + Intro para enviar',
  'Comments need a one-time database update first.': 'Para los comentarios hace falta antes una actualización única de la base de datos.',
  'Loading comments…': 'Cargando comentarios…', 'Someone who left': 'Alguien que ya no está', edited: 'editado', Edit: 'Editar', 'Delete this comment?': '¿Eliminar este comentario?',
  'No comments yet.': 'Aún no hay comentarios.', 'Guests can read comments but not write them.': 'Las personas invitadas pueden leer los comentarios, pero no escribirlos.',

  // ---------- the bell
  'For you: {n} new': 'Para ti: {n} nuevos', 'For you': 'Para ti', 'For you: comments, mentions and offers of help': 'Para ti: comentarios, menciones y ofrecimientos de ayuda',
  'last 30 days': 'últimos 30 días', Someone: 'Alguien',
  'Nothing yet. When someone mentions you with @, comments on your tasks, replies to you, or offers to help, it shows here.':
    'Aún no hay nada. Cuando alguien te mencione con @, comente en tus tareas, te responda u ofrezca ayuda, aparecerá aquí.',
  '{who} mentioned you on {task}': '{who} te ha mencionado en {task}', '{who} mentioned you in the notebook: {task}': '{who} te ha mencionado en el cuaderno: {task}',
  '{who} commented on your task {task}': '{who} ha comentado en tu tarea {task}', '{who} replied on {task}': '{who} ha respondido en {task}',
  '{who} replied in the notebook: {task}': '{who} ha respondido en el cuaderno: {task}', '{who} offered to help with {task}': '{who} se ofrece a ayudar con {task}',
  '{who} answered your offer of help with {task}': '{who} ha respondido a tu ofrecimiento de ayuda con {task}',
  '{who} accepted your offer to help with {task}': '{who} ha aceptado tu ayuda con {task}', '{who} said no thanks to your offer to help with {task}': '{who} ha dicho «no, gracias» a tu ayuda con {task}',

  // ---------- offers of help
  Accept: 'Aceptar', 'No thanks': 'No, gracias', You: 'Tú', Withdraw: 'Retirar', 'Stop helping': 'Dejar de ayudar',
  '{who} offered to help|you': '{who} te has ofrecido a ayudar', '{who} are helping': '{who} estás ayudando', '{who} offered to help': '{who} se ha ofrecido a ayudar', '{who} is helping': '{who} está ayudando',
  'This task is overdue for {name}. No goose flies alone.': 'Esta tarea de {name} está vencida. Ningún ganso vuela solo.', 'This task is overdue. No goose flies alone.': 'Esta tarea está vencida. Ningún ganso vuela solo.',
  '{n} day overdue': 'vencida hace {n} día', '{n} days overdue': 'vencida hace {n} días', 'Help {name}': 'Ayudar a {name}', 'Your overdue tasks on this goal': 'Tus tareas vencidas en este objetivo',
  '{name} is behind on one task': '{name} va con retraso en una tarea', '{name} is behind on {n} tasks': '{name} va con retraso en {n} tareas', '· no goose flies alone': '· ningún ganso vuela solo',
  'Teammates can offer to help with these; their offers arrive in your bell.': 'Tus compañeros pueden ofrecerse a ayudar con ellas; sus ofrecimientos llegan a tus avisos.',
  'Offered to help': 'Se ha ofrecido a ayudar', Helping: 'Ayudando', '{name} offered': '{name}: ofrecido', '{name} helping': '{name} ayuda', 'Withdraw offer': 'Retirar el ofrecimiento', 'Also behind:': 'También van con retraso:',

  // ---------- the Lens
  '{dimension}: from the project': '{dimension}: del proyecto', 'Filter by {name}': 'Filtrar por {name}', '{name}: any': '{name}: cualquiera',
  'The lens filters every screen at once': 'La lente filtra todas las pantallas a la vez', Lens: 'Lente',
  "Members see their own work in Review and Insights. Managers and admins can see anyone's.": 'Los miembros ven su propio trabajo en Revisión y Análisis. Quienes gestionan o administran pueden ver el de cualquiera.',
  'Person: me': 'Persona: yo', Person: 'Persona', '{name} (me)': '{name} (yo)', 'Filter by Goal': 'Filtrar por objetivo', 'Goal: any': 'Objetivo: cualquiera',
  'Goal: {tag}': 'Objetivo: {tag}', 'Goal: none': 'Objetivo: ninguno', Clear: 'Quitar filtros',

  // ---------- Dimensions dialog and the built-in Priority
  Priority: 'Prioridad', High: 'Alta', Medium: 'Media', Low: 'Baja',
  'Give the dimension a name, for example Region.': 'Ponle un nombre a la dimensión; por ejemplo, Región.', 'There is already a dimension called {name}.': 'Ya hay una dimensión llamada {name}.',
  'Dimensions are shared labels that work everywhere: on every task, as project defaults, in the Lens at the top and in charts. Rename a dimension or an option by editing its text; click a colour dot to change it.':
    'Las dimensiones son etiquetas compartidas que funcionan en todas partes: en cada tarea, como valores por defecto de los proyectos, en la Lente de arriba y en los gráficos. Cambia el nombre de una dimensión o de una opción editando su texto; haz clic en un punto de color para cambiarlo.',
  'Dimension name': 'Nombre de la dimensión', 'Every workspace has this dimension': 'Todos los espacios de trabajo tienen esta dimensión', 'Built in': 'Incluida',
  'Delete {name}': 'Eliminar {name}', 'Delete dimension': 'Eliminar dimensión', 'Change colour of {name}': 'Cambiar el color de {name}', 'Option name': 'Nombre de la opción',
  'Remove {name}': 'Quitar {name}', 'No options yet': 'Aún no hay opciones', 'Add an option and press Enter': 'Escribe una opción y pulsa Intro', 'Add option to {name}': 'Añadir opción a {name}',
  'Delete “{name}” from every project and task?': '¿Eliminar «{name}» de todos los proyectos y tareas?', 'New dimension, e.g. Region': 'Nueva dimensión; p. ej., Región',
  'New dimension name': 'Nombre de la nueva dimensión', 'Single choice': 'Una sola opción', 'Options, separated by commas (e.g. Europe, North Africa, Middle East)': 'Opciones separadas por comas (p. ej., Europa, Norte de África, Oriente Medio)',
  Options: 'Opciones', 'Create dimension': 'Crear dimensión',
  'useLens outside LensProvider': 'useLens outside LensProvider',
};
