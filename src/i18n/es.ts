/**
 * Goose in Spanish (Spain): the English text → its Spanish. Words follow the glossary Sam
 * approved on 3 Dec 2026 (Docs "Goose — Spanish glossary and translation plan"):
 * tú; neutral wording about people where possible; ganso, not oca; "Goose" and
 * "Flight of the Goose" stay in English; Hecha (task) / Terminado (project, goal).
 * A text missing here shows in English. Keep {places} exactly as in the English.
 * Grouped by where the text appears.
 */
import { ES_STRATEGY } from './es-strategy';
import { ES_PROJECTS } from './es-projects';
import { ES_TASKS } from './es-tasks';
import { ES_TEAM } from './es-team';
import { ES_REVIEW } from './es-review';
import { ES_MISC } from './es-misc';
import { ES_HOLIDAYS } from './es-holidays';

export const ES: Record<string, string> = {
  ...ES_STRATEGY,
  ...ES_PROJECTS,
  ...ES_TASKS,
  ...ES_TEAM,
  ...ES_REVIEW,
  ...ES_MISC,
  ...ES_HOLIDAYS,
  // ---------- top bar and app shell
  Timeline: 'Cronograma', Strategy: 'Estrategia', Projects: 'Proyectos', Tasks: 'Tareas', Team: 'Equipo', Review: 'Revisión', Insights: 'Análisis',
  Help: 'Ayuda', 'Sign out': 'Salir', 'Search tasks': 'Buscar tareas', 'Search tasks|placeholder': 'Buscar', 'New task': 'Nueva tarea',
  '{app} help': 'Ayuda de {app}',
  'Data: export, import and backup': 'Datos: exportar, importar y copia de seguridad',
  'Colour palette': 'Paleta de colores', 'Colour palette: {name}': 'Paleta de colores: {name}',
  'Goose feather': 'Pluma de ganso', 'Golden meadow': 'Prado dorado', 'Forest calm': 'Calma del bosque', 'Evening glow': 'Luz de atardecer', 'Coastal breeze': 'Brisa costera',
  'Loading…': 'Cargando…', 'Something went wrong': 'Algo ha fallado', 'Opening your workspace…': 'Abriendo tu espacio de trabajo…',
  'Solo mode is on, so the Team page is hidden. To work with other people, switch solo mode off in Your profile (your picture at the top right).':
    'El modo individual está activado, así que la página Equipo está oculta. Para trabajar con otras personas, desactívalo en Tu perfil (tu foto, arriba a la derecha).',

  // ---------- roles
  Admin: 'Administrador', Manager: 'Gestor', Member: 'Miembro', Guest: 'Invitado',

  // ---------- due dates
  Today: 'Hoy', Tomorrow: 'Mañana', Yesterday: 'Ayer',
  '{n} task': '{n} tarea', '{n} tasks': '{n} tareas',

  // ---------- menu on your picture
  'You and your workspaces': 'Tú y tus espacios de trabajo', '{role} in {workspace}': '{role} en {workspace}',
  'Your profile': 'Tu perfil', 'Your profile and name here': 'Tu perfil y tu nombre aquí', Workspaces: 'Espacios de trabajo',
  'New workspace': 'Nuevo espacio de trabajo', 'Rename this workspace': 'Cambiar el nombre de este espacio', 'Rename workspace': 'Cambiar el nombre del espacio',
  Language: 'Idioma',
  'A separate space with its own projects, goals, tasks and people, for example one for your company and one for an association. You are its admin, and you can use a different name and picture in it.':
    'Un espacio aparte con sus propios proyectos, objetivos, tareas y personas; por ejemplo, uno para tu empresa y otro para una asociación. Lo administras tú, y en él puedes usar otro nombre y otra foto.',
  Name: 'Nombre', 'e.g. Heritage association': 'p. ej., Asociación de patrimonio', 'Give the workspace a name.': 'Ponle un nombre al espacio de trabajo.',
  'New workspaces need a one-time database update first.': 'Para crear espacios de trabajo hace falta antes una actualización única de la base de datos.',
  Cancel: 'Cancelar', Save: 'Guardar', 'Saving…': 'Guardando…', 'Create workspace': 'Crear espacio de trabajo',

  // ---------- Your profile and welcome
  'This picture could not be read. Try a PNG or JPG.': 'No se ha podido leer esta imagen. Prueba con un PNG o un JPG.',
  'Choose a picture file (PNG, JPG or WebP).': 'Elige un archivo de imagen (PNG, JPG o WebP).',
  'The picture could not be uploaded: {reason}': 'No se ha podido subir la imagen: {reason}',
  'Change picture': 'Cambiar foto', 'Add a picture': 'Añadir una foto', 'Use initials instead': 'Usar mis iniciales', 'Uploading…': 'Subiendo…',
  'Optional. Without a picture, your initials show on your colour.': 'Opcional. Sin foto, se muestran tus iniciales sobre tu color.',
  'Your name': 'Tu nombre', 'First and last name': 'Nombre y apellidos', 'Job title': 'Puesto', optional: 'opcional', 'e.g. Senior Geoscientist': 'p. ej., Geocientífico sénior',
  'Your colour': 'Tu color', 'Colour {c}': 'Color {c}', 'Used for your initials and your marks on shared screens.': 'Se usa para tus iniciales y tus marcas en las pantallas compartidas.',
  'Add your name.': 'Añade tu nombre.', 'Welcome to {app}': 'Te damos la bienvenida a {app}',
  'Tell your teammates who you are. You can change this any time from your picture at the top right.': 'Cuéntale a tu equipo quién eres. Puedes cambiarlo cuando quieras desde tu foto, arriba a la derecha.',
  Continue: 'Continuar',
  'Different names per workspace need a one-time database update first.': 'Para usar nombres distintos en cada espacio hace falta antes una actualización única de la base de datos.',
  'Change your name, job title and picture in': 'Cambiar tu nombre, puesto y foto en',
  'All my workspaces': 'Todos mis espacios de trabajo', 'The same in all {n}, replacing what you use in the others.': 'Igual en los {n}, sustituyendo lo que usas en los demás.',
  'Only in {workspace}': 'Solo en {workspace}', 'Your other workspaces keep their own.': 'Tus otros espacios conservan lo suyo.',
  'Signed in as {email}.': 'Has iniciado sesión como {email}.', 'Your role in {workspace} is': 'Tu función en {workspace} es',
  '; the workspace’s admins set it.': '; la deciden quienes administran el espacio.',
  'all your workspaces': 'todos tus espacios de trabajo',
  'Goose shows its screens, dates and numbers in this language. You can also switch from your picture at the top right.':
    'Goose muestra sus pantallas, fechas y números en este idioma. También puedes cambiarlo desde tu foto, arriba a la derecha.',
  Workspace: 'Espacio de trabajo', 'applies straight away': 'se aplica al momento',
  'I work on my own (solo mode)': 'Trabajo por mi cuenta (modo individual)',
  'Solo mode is available while you are the only person in this workspace.': 'El modo individual está disponible mientras seas la única persona en este espacio.',
  '{n} other person is in it now; remove them from the Team page first.': 'Ahora hay {n} persona más; quítala antes desde la página Equipo.',
  '{n} other people are in it now; remove them from the Team page first.': 'Ahora hay {n} personas más; quítalas antes desde la página Equipo.',
  'Team, people and sharing options are hidden. Untick this to invite people and work together again; nothing is lost.':
    'Las opciones de equipo, personas y compartir están ocultas. Desmárcalo para invitar a otras personas y volver a trabajar juntos; no se pierde nada.',
  'Hides the Team page and every option about other people and teams, for a simpler Goose when you work alone. You can switch it off at any time.':
    'Oculta la página Equipo y todas las opciones sobre otras personas y equipos, para un Goose más sencillo cuando trabajas solo. Puedes desactivarlo cuando quieras.',
  'On this computer': 'En este ordenador', 'Geese fly when work is done': 'Los gansos vuelan al terminar el trabajo',
  'One goose crosses the screen when you finish a task, and a V of geese when a project is done or a goal is reached.':
    'Un ganso cruza la pantalla cuando terminas una tarea, y una formación en V cuando se termina un proyecto o se alcanza un objetivo.',

  // ---------- emails section of Your profile
  Emails: 'Correos', 'to {email}': 'a {email}', 'Emails need a one-time database update first.': 'Para los correos hace falta antes una actualización única de la base de datos.',
  'Email me about my work in Goose': 'Enviarme correos sobre mi trabajo en Goose',
  'Someone mentions me with @': 'Alguien me menciona con @', 'Comments on my tasks, and replies where I commented': 'Comentarios en mis tareas y respuestas donde he comentado',
  'Someone gives me a task': 'Alguien me asigna una tarea', 'Offers of help, and answers to my offers': 'Ofrecimientos de ayuda y respuestas a los míos',
  'My tasks due tomorrow (in the morning)': 'Mis tareas que vencen mañana (por la mañana)',
  'As it happens': 'Al momento', 'Within a few minutes, grouped into one email.': 'En pocos minutos, agrupado en un solo correo.',
  'Once a day': 'Una vez al día', 'One email each morning with everything since the last one.': 'Un correo cada mañana con todo lo ocurrido desde el anterior.',
  'See an example': 'Ver un ejemplo', 'Send me a test email': 'Enviarme un correo de prueba',

  // ---------- sign-in page
  'Sign in': 'Iniciar sesión', 'Create your account': 'Crea tu cuenta', 'Reset your password': 'Restablece tu contraseña', 'Sign in with an email link': 'Inicia sesión con un enlace por correo',
  'Create account': 'Crear cuenta', 'Email me a reset link': 'Enviarme un enlace para restablecerla', 'Email me a sign-in link': 'Enviarme un enlace para entrar',
  'That email and password do not match. If you signed in before with an email link, use “Forgot password?” to choose a password.':
    'El correo y la contraseña no coinciden. Si antes entrabas con un enlace por correo, usa «¿Has olvidado la contraseña?» para elegir una.',
  'Please confirm your email first: open the confirmation email we sent you, then sign in.': 'Confirma antes tu correo: abre el correo de confirmación que te hemos enviado y después inicia sesión.',
  'Goose is invite-only for now. This address has not been approved yet: ask for access at flightofthegoose.com, or use the address your invitation went to.':
    'Por ahora, a Goose solo se entra con invitación. Esta dirección aún no está aprobada: solicita acceso en flightofthegoose.com o usa la dirección a la que llegó tu invitación.',
  'Too many attempts. Please wait a few minutes and try again.': 'Demasiados intentos. Espera unos minutos y vuelve a probar.',
  'Choose a longer password (at least {n} characters).': 'Elige una contraseña más larga (al menos {n} caracteres).',
  Hide: 'Ocultar', Show: 'Mostrar',
  'Enter a valid email address.': 'Escribe una dirección de correo válida.', 'Choose a password of at least {n} characters.': 'Elige una contraseña de al menos {n} caracteres.',
  'Enter your password.': 'Escribe tu contraseña.', 'The two passwords are not the same.': 'Las dos contraseñas no coinciden.',
  'We sent a confirmation link to {email}. Open it to finish creating your account. If you already have an account with this address, sign in instead.':
    'Hemos enviado un enlace de confirmación a {email}. Ábrelo para terminar de crear tu cuenta. Si ya tienes una cuenta con esta dirección, inicia sesión.',
  'If an account exists for {email}, we sent a link to choose a new password. Open it on this device.':
    'Si existe una cuenta para {email}, te hemos enviado un enlace para elegir una contraseña nueva. Ábrelo en este dispositivo.',
  'We sent a sign-in link to {email}. Open it on this device to continue. If you have not confirmed your email address yet, the email will be the confirmation link instead; opening it signs you in just the same.':
    'Hemos enviado un enlace para entrar a {email}. Ábrelo en este dispositivo para continuar. Si aún no has confirmado tu dirección, el correo será el enlace de confirmación; al abrirlo entrarás igualmente.',
  'Back to sign in': 'Volver a iniciar sesión',
  'If someone invited you, use the address the invitation went to.': 'Si alguien te ha invitado, usa la dirección a la que llegó la invitación.',
  'Enter your email and we will send you a link to choose a new password.': 'Escribe tu correo y te enviaremos un enlace para elegir una contraseña nueva.',
  'We will email you a one-time link, no password needed.': 'Te enviaremos por correo un enlace de un solo uso, sin contraseña.',
  Email: 'Correo electrónico', 'name@company.com': 'nombre@empresa.com', Password: 'Contraseña', 'At least {n} characters.': 'Al menos {n} caracteres.',
  'Repeat the password': 'Repite la contraseña', 'Please wait…': 'Un momento…',
  'Forgot password?': '¿Has olvidado la contraseña?', 'Email me a link instead': 'Enviarme un enlace por correo', 'Create an account': 'Crear una cuenta',
  'Request access': 'Solicitar acceso', '← Back to flightofthegoose.com': '← Volver a flightofthegoose.com',
  'Choose a new password.': 'Elige una contraseña nueva.', 'You will stay signed in afterwards.': 'Después seguirás con la sesión iniciada.',
  'New password': 'Contraseña nueva', 'Repeat it': 'Repítela', 'Save password': 'Guardar contraseña', 'Cancel and sign out': 'Cancelar y salir',
};
