/** Spanish for Team, people and teams, holidays and days off, and copy as a picture (see es.ts). */
export const ES_TEAM: Record<string, string> = {
  // ---------- Team page
  'Sending again is not available yet: the database update has not been applied.': 'Aún no se puede volver a enviar: falta aplicar la actualización de la base de datos.',
  'We sent the invitation to {email} again.': 'Hemos vuelto a enviar la invitación a {email}.',
  '{n} person': '{n} persona', '{n} people': '{n} personas', '{n} team': '{n} equipo', '{n} teams': '{n} equipos', Everyone: 'Todo el mundo',
  'Invite a person': 'Invitar a alguien', 'New team': 'Nuevo equipo',
  'No teams yet. Teams group people, and a project shared with a team includes everyone in it.': 'Aún no hay equipos. Los equipos agrupan a personas, y un proyecto compartido con un equipo incluye a todo el equipo.',
  'Who works on what': 'Quién trabaja en qué', 'the table': 'la tabla', 'No one in this team yet.': 'Aún no hay nadie en este equipo.',
  Lead: 'Líder', none: 'ninguno', 'Shared projects': 'Proyectos compartidos', 'none yet (share a project with this team in its Project settings)': 'ninguno aún (comparte un proyecto con este equipo en sus Ajustes del proyecto)',
  'Team settings': 'Ajustes del equipo', 'Has not signed in yet': 'Aún no ha entrado', Invited: 'Invitado', '· lead': '· líder',
  'Email the invitation to this person again': 'Volver a enviar la invitación a esta persona', 'Sending…': 'Enviando…', 'Send the invitation again': 'Volver a enviar la invitación',
  'this card': 'esta tarjeta', 'Edit {name}': 'Editar a {name}', '{away} until {date}': '{away} hasta el {date}', 'Away now': 'Ausente ahora',
  'Next days off: {when}': 'Próximos días libres: {when}', 'No days off planned': 'Sin días libres previstos', 'Your days off': 'Tus días libres', 'Days off': 'Días libres',
  '★ tasks owned': '★ tareas de las que es responsable', '○ collaborating': '○ colabora', 'done, 30 days': 'hechas, 30 días', 'hours, 30 days': 'horas, 30 días',
  'owns the project': 'lleva el proyecto', 'in the project': 'está en el proyecto', 'in the project through a team': 'está en el proyecto a través de un equipo',
  'not in the project, but works on its tasks': 'no está en el proyecto, pero trabaja en sus tareas', 'not in the project': 'no está en el proyecto',
  'owns {own} open tasks, collaborates on {helps}': 'responsable de {own} tareas abiertas, colabora en {helps}', 'Not in any project yet.': 'Aún no está en ningún proyecto.',
  'open tasks they own': 'tareas abiertas de las que es responsable', 'open tasks they collaborate on': 'tareas abiertas en las que colabora',
  'Nothing to show yet. Create projects and add people to them.': 'Aún no hay nada que mostrar. Crea proyectos y añade personas.', Total: 'Total',
  '{name} on {project}': '{name} en {project}', '{name}, in these projects:': '{name}, en estos proyectos:',
  '{project}: the people shown own {own} open tasks and collaborate on {helps}': '{project}: las personas que se muestran son responsables de {own} tareas abiertas y colaboran en {helps}',
  'The darker the cell, the busier they are there. Totals add up the cells of each row and column.': 'Cuanto más oscura la celda, más ocupada está esa persona ahí. Los totales suman las celdas de cada fila y columna.',

  // ---------- team and person dialogs
  'Give the team a name.': 'Ponle un nombre al equipo.', 'Create team': 'Crear equipo', 'e.g. Reservoir modelling': 'p. ej., Modelado de yacimientos',
  'No lead': 'Sin líder', 'The lead can change the team’s members and settings.': 'Quien lidera el equipo puede cambiar sus personas y sus ajustes.', Badge: 'Insignia',
  'The image replaces the initials everywhere the team appears.': 'La imagen sustituye a las iniciales en todos los sitios donde aparece el equipo.',
  'Without an image, the team shows its initials on its colour.': 'Sin imagen, el equipo muestra sus iniciales sobre su color.',
  'Delete this team? People stay; projects shared with it lose those members unless they are added directly.': '¿Eliminar este equipo? Las personas se quedan; los proyectos compartidos con él las pierden, salvo que estén añadidas directamente.',
  'Delete team': 'Eliminar equipo', 'Add a valid email address.': 'Añade una dirección de correo válida.', 'Add a name.': 'Añade un nombre.',
  'Invited {email}. We emailed them the invitation; they join this workspace when they create an account or sign in with that address.':
    'Has invitado a {email}. Le hemos enviado la invitación por correo; entrará en este espacio cuando cree una cuenta o inicie sesión con esa dirección.',
  'Edit person': 'Editar persona', Invite: 'Invitar', Remove: 'Quitar',
  'The person joins this workspace with the access level you choose as soon as they sign in to Goose with this email address. We email them the invitation when you click Invite.':
    'La persona entra en este espacio con el nivel de acceso que elijas en cuanto inicie sesión en Goose con esta dirección. Le enviamos la invitación por correo cuando pulsas Invitar.',
  'e.g. Reservoir Engineer': 'p. ej., Ingeniera de yacimientos', 'Access level': 'Nivel de acceso', 'Your own access level cannot be changed here.': 'Tu propio nivel de acceso no se puede cambiar aquí.',
  Teams: 'Equipos', 'No teams yet. Create one with New team.': 'Aún no hay equipos. Crea uno con Nuevo equipo.',
  'Remove {name}? Their tasks become unassigned and the projects they own pass to you.': '¿Quitar a {name}? Sus tareas se quedan sin responsable y los proyectos que lleva pasan a ti.',
  'Remove person': 'Quitar persona',

  // ---------- holidays and days off
  'New calendar': 'Nuevo calendario', 'Those days are already in this calendar.': 'Esos días ya están en este calendario.', 'Choose a date first.': 'Elige antes una fecha.',
  'The last day comes before the first.': 'El último día es anterior al primero.', 'Give every calendar a name.': 'Ponle un nombre a cada calendario.',
  'The holidays of this workspace, tinted in the Calendar and on the Timeline so nobody plans work or meetings on them.': 'Los festivos de este espacio de trabajo, coloreados en el Calendario para que nadie planifique trabajo ni reuniones en ellos.',
  'Admins keep them.': 'Los mantiene quien administra.', Untitled: 'Sin título',
  'No holiday calendar yet. Create one, then fill it in with the official holidays or add your own days.': 'Aún no hay calendario de festivos. Crea uno y rellénalo con los festivos oficiales o añade tus propios días.',
  'No holidays yet.': 'Aún no hay festivos.', 'Comunidad de Madrid': 'Comunidad de Madrid', 'Show in my Calendar and Timeline': 'Mostrar en mi Calendario',
  'Fill in official holidays': 'Rellenar festivos oficiales', 'Fill in': 'Rellenar',
  'National public holidays (regional ones are not included). Islamic holidays follow the moon: their dates are the expected ones and may move by a day once announced. For other places and years, add the days below.':
    'Festivos nacionales (no se incluyen los regionales). Los festivos islámicos siguen la luna: sus fechas son las previstas y pueden moverse un día cuando se anuncien. Para otros lugares y años, añade los días abajo.',
  'No days in this calendar yet.': 'Aún no hay días en este calendario.', 'Add a day or a period': 'Añadir un día o un periodo', 'First day': 'Primer día', to: 'a',
  'Last day (optional)': 'Último día (opcional)', 'Office closed': 'Oficina cerrada', Add: 'Añadir', 'Remove this calendar': 'Quitar este calendario', 'Choose the first day.': 'Elige el primer día.',
  'Holidays, conferences, any time away. Everyone in the workspace sees them in the Calendar, so nobody plans work for you on those days.':
    'Vacaciones, congresos, cualquier ausencia. Todo el espacio los ve en el Calendario, para que nadie te planifique trabajo esos días.',
  'Holidays, conferences, any time away. Everyone in the workspace sees them in the Calendar, so nobody plans work for {name} on those days.':
    'Vacaciones, congresos, cualquier ausencia. Todo el espacio los ve en el Calendario, para que nadie le planifique trabajo a {name} esos días.',
  'No days off yet.': 'Aún no hay días libres.', 'Add days off': 'Añadir días libres', 'Last day': 'Último día', Holiday: 'Vacaciones', Year: 'Año',
  'Edit holidays': 'Editar festivos', 'Next 30 days': 'Próximos 30 días', '{name} away': '{name}, ausente', 'No holidays and nobody away in the next 30 days.': 'No hay festivos ni ausencias en los próximos 30 días.',
  "Show this calendar's holidays in my Calendar": 'Mostrar los festivos de este calendario en mi Calendario', 'In my Calendar': 'En mi calendario', 'No days in {year}.': 'No hay días en {year}.',
  'No holidays yet. Edit holidays to add a calendar for each place the company works in.': 'Aún no hay festivos. Usa Editar festivos para añadir un calendario por cada lugar donde trabaja la empresa.',
  'Holidays and days off need a one-time database update first.': 'Para los festivos y días libres hace falta antes una actualización única de la base de datos.',

  // ---------- copy as a picture
  'Copied: paste it into a document, slide or email': 'Copiado: pégalo en un documento, una diapositiva o un correo', 'This browser did not allow copying the picture': 'Este navegador no ha permitido copiar la imagen',
  'Making the picture…': 'Preparando la imagen…', 'Copy {what} as a picture': 'Copiar {what} como imagen',

  // ---------- holiday allowances (one person's year, the balance table)
  'Your holidays and days off': 'Tus vacaciones y días libres', 'Holidays and days off': 'Vacaciones y días libres',
  'Holiday|kind': 'Vacaciones', 'Away|kind': 'Fuera', 'Away (conference, trip)': 'Fuera (congreso, viaje)', 'Other leave': 'Otro permiso',
  Allowance: 'Días al año', Taken: 'Disfrutados', Booked: 'Reservados', Left: 'Quedan', Weekend: 'Fin de semana',
  '{days} + {carried} carried over': '{days} + {carried} del año anterior', 'as in {year}': 'como en {year}', 'set for {year}': 'fijados para {year}', 'not set': 'sin fijar',
  'before today': 'antes de hoy', 'from today on': 'de hoy en adelante', 'no allowance yet': 'aún sin días fijados', 'more than the allowance': 'más de los que tocan', 'to book': 'por reservar',
  'Previous year': 'Año anterior', 'Next year': 'Año siguiente', 'Based in': 'Calendario de festivos',
  'Counting holiday days needs a one-time database update first.': 'Para contar los días de vacaciones hace falta antes una actualización única de la base de datos.',
  'No holiday calendars in this workspace yet.': 'Aún no hay calendarios de festivos en este espacio de trabajo.',
  'Choose the calendars of the place where {name} works, so public holidays are not counted as holiday days.': 'Elige los calendarios del lugar donde trabaja {name}, para que los festivos no cuenten como días de vacaciones.',
  'Choose the calendars of the place where you work, so public holidays are not counted as holiday days.': 'Elige los calendarios del lugar donde trabajas, para que los festivos no cuenten como días de vacaciones.',
  'No holiday calendar chosen yet: public holidays are counted as working days. An admin or manager can choose one.': 'Aún no hay calendario de festivos: los festivos cuentan como días laborables. Un administrador o gestor puede elegirlo.',
  'Holiday days in {year}': 'Días de vacaciones en {year}', 'Carried over from {year}': 'Traídos de {year}', 'Bring over the {n} left': 'Traer los {n} que quedan',
  'Note (optional)': 'Nota (opcional)', 'Some of those days are already in the list.': 'Algunos de esos días ya están en la lista.',
  '{n} from the allowance': '{n} de vacaciones', '{n} away, not taken from the allowance': '{n} fuera, no se descuentan de las vacaciones', 'not counted: {list}': 'no cuentan: {list}',
  '{n} working day': '{n} día laborable', '{n} working days': '{n} días laborables', '{n} weekend day': '{n} día de fin de semana', '{n} weekend days': '{n} días de fin de semana',
  '{n} public holiday': '{n} festivo', '{n} public holidays': '{n} festivos', '{n} day': '{n} día', '{n} days': '{n} días', '{n} day away': '{n} día fuera', '{n} days away': '{n} días fuera',
  'No days off in {year}.': 'No hay días libres en {year}.', 'Holiday balance {year}': 'Vacaciones {year}: saldo', 'Your holiday balance {year}': 'Tus vacaciones {year}: saldo',
  'not chosen': 'sin elegir', '{n} carried': '{n} del año anterior', "Open {name}'s holidays and days off": 'Abrir las vacaciones y días libres de {name}',
  'Holiday days left this year': 'Días de vacaciones que quedan este año',
};
