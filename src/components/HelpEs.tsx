import type { ReactNode } from 'react';
import { useSolo } from '../lib/solo';
import { APP_NAME } from '../config';

/**
 * Help in Spanish: the same topics as HelpPanel.tsx, in the same house style (a lead sentence, then one
 * bullet list with a bold phrase at the start of each point). Keep both languages in step when features change.
 * Words follow the approved glossary and the Spanish labels on screen.
 */

/** Statuses with their coloured dots, as they appear on the cards. */
export function Dots({ items }: { items: [string, string, string][] }) {
  return <ul className="hdots">{items.map(([tone, label, desc]) => <li key={label}><span className={`tonedot tone-${tone}`}>{label}</span><span>{desc}</span></li>)}</ul>;
}

function HolidaysHelpEs() {
  const { solo } = useSolo();
  return <>
    <p className="lead">Ve de un vistazo qué días conviene dejar libres de trabajo y reuniones, en cada lugar donde trabaja la empresa.</p>
    <ul>
      <li><b>Los festivos</b> son de todo el espacio de trabajo, con un calendario por lugar y un color para cada uno (por ejemplo <i>Comunidad de Madrid</i>, <i>Alemania</i>, <i>Egipto</i>). {solo ? <>Ábrelos con <b>Festivos</b> en el Calendario.</> : <>Están en la página <b>Equipo</b>, pestaña <b>Festivos</b>: los próximos 30 días (festivos y personas ausentes) y cada calendario del año que elijas.</>}</li>
      <li>Quien administra los mantiene con <b>Editar festivos</b>: <b>Rellenar festivos oficiales</b> añade un año entero de un clic (Comunidad de Madrid y ciudad de Madrid; los festivos nacionales de Alemania, Francia, Italia, Grecia, Reino Unido, Estados Unidos, Venezuela, Turquía, Egipto, Argelia, Túnez, Libia y Marruecos). Los festivos islámicos siguen la luna, así que sus fechas son las previstas y pueden moverse un día. También puedes añadir tus propios días o periodos, como un cierre de la oficina.</li>
      <li>Los festivos aparecen <b>coloreados en el Calendario</b> con su nombre. Un día que es festivo en dos o más calendarios sale simplemente en <b>rojo</b>; pasa el ratón por su nombre para ver cuáles. Desmarca <b>En mi calendario</b> en un calendario para ocultarlo solo para ti.</li>
      {!solo && <li><b>Los días libres</b> son personales. Añade los tuyos desde tu tarjeta en la página Equipo (<b>Tus días libres</b>): pulsa un primer y un último día en el calendario del año, o escribe las fechas. Quien administra puede añadirlos para cualquiera. Todo el mundo los ve: la tarjeta dice quién está ausente y el Calendario muestra su foto esos días.</li>}
      {!solo && <li><b>Tres tipos</b> de ausencia:
        <ul><li><b>Vacaciones</b> se descuentan de tus días.</li><li><b>Fuera</b> (un congreso, un viaje de trabajo) y <b>Otro permiso</b> solo te marcan como ausente.</li></ul></li>}
      {!solo && <li><b>Tus días de vacaciones</b> son los que tienes en un año, más los que traigas del anterior. Los fijan administradores y gestores en tu ventana; un año sin cifra propia mantiene la del anterior. Solo los ves tú, los gestores y los administradores.</li>}
      {!solo && <li><b>Solo cuentan los días laborables</b>: no cuentan los fines de semana ni los festivos de tu <b>calendario de festivos</b> (por ejemplo Comunidad de Madrid y ciudad de Madrid). Administradores y gestores eligen esos calendarios para cada persona. Un periodo que cruza Año Nuevo cuenta para cada año.</li>}
      {!solo && <li><b>Disfrutados, reservados y quedan</b> aparecen sobre tu calendario del año: disfrutados son los de antes de hoy, reservados los de hoy en adelante. Gestores y administradores ven los de todos en <b>Vacaciones: saldo</b>, en la pestaña Festivos; pulsa una fila para abrir a esa persona.</li>}
      <li>Al arrastrar una tarea en el Calendario a un festivo{solo ? '' : ' o a un día en que su responsable está ausente'}, Goose pregunta antes de moverla y dice por qué.</li>
    </ul></>;
}

function EmailsHelpEs() {
  const { solo } = useSolo();
  return <>
    <p className="lead">{APP_NAME} puede escribirte por correo, para que no tengas que tenerlo abierto para saber qué te necesita.</p>
    <ul>
      {!solo && <li><b>De qué te avisa:</b> alguien te menciona con @ (en un comentario, en la descripción de una tarea o en una entrada del cuaderno), comenta en tus tareas, responde donde comentaste, te asigna una tarea o se ofrece a ayudarte (y las respuestas a tus propios ofrecimientos).</li>}
      <li><b>Las tareas que vencen mañana</b> llegan en el correo de la mañana{solo ? ', para que no se te pase ninguna fecha' : ''}.</li>
      <li><b>Al momento o una vez al día.</b> Al momento, los correos salen en pocos minutos y varias cosas a la vez llegan en un solo correo. Una vez al día, recibes un correo cada mañana con todo lo ocurrido desde el anterior.</li>
      <li>Nunca te llega un correo por algo que hiciste tú{solo ? '' : ', ni por tareas que no puedes ver'}.</li>
      <li><b>Los correos están desactivados hasta que los actives</b> en <b>Tu perfil</b> (tu foto, arriba a la derecha), en <b>Correos</b>. Ahí también puedes activar o desactivar cada tipo. Se aplica a todos tus espacios de trabajo. <b>Ver un ejemplo</b> muestra cómo es un correo; <b>Enviarme un correo de prueba</b> comprueba que te llegan. Cada correo tiene un enlace para volver a estos ajustes.</li>
      {!solo && <li>Los enlaces de un correo abren la tarea o la entrada del cuaderno, en el espacio de trabajo correcto.</li>}
    </ul></>;
}

export const TOPICS_ES: Record<string, { title: string; body: ReactNode }> = {
  start: { title: `Cómo se organiza ${APP_NAME}`, body: <>
    <p className="lead">{APP_NAME} funciona en tres niveles, del largo plazo al día de hoy:</p>
    <ol className="steps">
      <li><b>Estrategia: objetivos.</b> Los resultados que persigues, por ejemplo «Crecer en el norte de África». Un objetivo tiene un periodo (o no tiene fecha de fin) y puede dividirse en subobjetivos.</li>
      <li><b>Proyectos.</b> Los trabajos que sirven a esos objetivos. Un proyecto es <i>con fecha de fin</i> (un inicio y un final, como un estudio para un cliente) o <i>continuo</i> (soporte, trabajo interno, todo lo que no tiene fin). Un proyecto puede servir a varios objetivos, o a ninguno.</li>
      <li><b>Tareas.</b> Lo que hay que hacer en concreto, con fecha de vencimiento, una persona responsable y el tiempo dedicado. Una tarea suele estar en un proyecto; también puede vincularse directamente a un objetivo.</li>
    </ol>
    <p>El progreso sube hacia arriba: terminar tareas hace avanzar el proyecto, y las tareas del proyecto hacen avanzar sus objetivos. Así planificas desde arriba y trabajas desde abajo.</p>
    <p><b>Los espacios de trabajo</b> separan mundos distintos, por ejemplo tu empresa y una asociación: cada uno tiene sus propios objetivos, proyectos, tareas y personas. Haz clic en tu foto (arriba a la derecha) para pasar de uno a otro o crear uno nuevo. Tu función puede ser distinta en cada espacio, y también el nombre y la foto que ven los demás.</p>
    <p className="hint">La barra superior sigue el mismo orden: Cronograma para la visión general; después Estrategia, Proyectos y Tareas; y por último Equipo, Revisión y Análisis para mirar atrás y compartir.</p></> },
  timeline: { title: 'Cronograma', body: <>
    <p className="lead">La pantalla de inicio: todo en una sola línea de tiempo, para ver de un vistazo qué está en marcha, qué viene y qué se ha retrasado.</p>
    <ul>
      <li><b>Agrupado por objetivo.</b> Cada objetivo es una franja fina con su estado y su fecha de fin (una bandera marca el final). Debajo van sus proyectos y después un carril <i>Sin proyecto</i> para las tareas del objetivo que no están en ningún proyecto. Tras los objetivos vienen los <b>proyectos sin objetivo</b> y, al final, las <b>tareas sueltas</b> (sin proyecto ni objetivo). Un proyecto vinculado a varios objetivos aparece bajo el primero. Desmarca <b>Agrupar por objetivo</b> (arriba a la derecha) para ver solo proyectos.</li>
      <li><b>Pliega un objetivo</b> con la flecha de su franja para recoger sus proyectos; la franja dice qué está plegado. Haz clic en el estado de la franja para abrir el objetivo.</li>
      <li><b>Cada proyecto es un carril.</b> Una banda sólida es un proyecto con fecha de fin, que acaba en esa fecha. Un proyecto continuo es sólido hasta hoy y rayado después, porque sigue en marcha.</li>
      <li><b>Oculta un carril</b> que no necesites ver: pasa el ratón por su nombre y haz clic en el ojo tachado. <b>«n ocultos»</b>, arriba a la derecha, los lista para volver a mostrarlos. Goose lo recuerda por ti, en cualquier ordenador.</li>
      <li>Las fechas de arriba son lunes y viernes (meses y trimestres cuando alejas el zoom).</li>
      <li><b>Las tareas son puntos</b> en su fecha de vencimiento. Un anillo rojo indica que está vencida; marca «Mostrar hechas» para ver las terminadas.</li>
      <li>Cambia el zoom con <b>Semanas / Meses / Trimestres</b>; <b>Hoy</b> te devuelve al día de hoy. Haz clic en el nombre de un proyecto para abrirlo, y en un punto para abrir la tarea.</li>
    </ul></> },
  strategy: { title: 'Estrategia', body: <>
    <p className="lead">Tus objetivos y cuánto les falta.</p>
    <ul>
      <li><b>El progreso</b> se calcula en este orden: la parte de tareas hechas en los proyectos vinculados y en las tareas vinculadas directamente al objetivo; si no hay ninguna, la media del progreso de sus subobjetivos; si no, el progreso manual fijado en el objetivo.</li>
      <li><b>El estado</b> (Va bien, En riesgo, Desviado, En calma, Terminado) se calcula con la misma regla que los proyectos, o se fija a mano en el formulario del objetivo. Consulta <i>Estado: ¿va bien o no?</i>.</li>
      <li>Vincula proyectos a un objetivo en el propio objetivo o en los Ajustes del proyecto. <b>Añadir tarea a este objetivo</b> crea una tarea vinculada directamente a él.</li>
      <li>Cada objetivo tiene una <b>etiqueta</b>: un nombre corto de hasta 8 caracteres y un color, que se fijan en el formulario del objetivo (Goose propone uno a partir del título). La etiqueta representa al objetivo donde su nombre no cabe: la columna Objetivo de la lista de tareas, las tarjetas y páginas de proyecto, y la Lente. Los subobjetivos comparten el color de su objetivo, para que la familia se lea como una sola. Una etiqueta <b>discontinua</b> indica que la tarea cuenta para el objetivo a través de su proyecto.</li>
      <li><b>Travesía</b> (arriba a la derecha) muestra cada objetivo como una ruta desde un nido hasta una bandera, con las personas que participan volando en bandada a la altura del progreso. La línea discontinua marca dónde debería estar ya la bandada según las fechas del objetivo. Quien más ha terminado esta semana va en cabeza; quien tiene tareas vencidas se queda atrás. Pasa el ratón por un ganso para ver por qué.</li>
      <li>Cada objetivo sobrevuela su propio <b>paisaje</b> (colinas verdes, desierto, montañas, costa, bosque, lago, campos de cultivo o ciudad) y lleva un <b>símbolo</b>; elige ambos en el formulario del objetivo, junto con su color. <b>El tiempo que hace</b> muestra el estado: cielo despejado cuando va bien, nubes cuando está en riesgo, tormenta cuando va desviado, niebla cuando está en calma y atardecer cuando está terminado.</li>
      <li>Un ganso que se queda atrás tiene tareas vencidas; haz clic en él para <b>ofrecer ayuda</b> (consulta <i>Ningún ganso vuela solo</i>).</li>
      <li><b>Los objetivos sin fecha de fin vuelan en etapas trimestrales.</b> La ruta es el trimestre en curso y la bandera es el ritmo del trimestre pasado: terminar tantas tareas del objetivo como entonces. Ir por delante de la línea discontinua significa ir más rápido que el trimestre pasado. El primer trimestre marca el ritmo. Su barra muestra el ritmo de este trimestre, a título informativo: su estado depende del trabajo vencido y de la actividad (consulta <i>Estado: ¿va bien o no?</i>).</li>
      <li>La <b>bitácora de vuelo</b> de cada objetivo tiene una columna por trimestre: su altura son las tareas terminadas, y una banderita marca cada proyecto terminado. El trimestre en curso muestra un contorno discontinuo a la altura del trimestre pasado, el ritmo que hay que igualar.</li>
      <li>Las pestañas de año muestran los objetivos en marcha en cada año.</li>
    </ul></> },
  projects: { title: 'Proyectos y cuadernos', body: <>
    <p className="lead">Cada proyecto en una tarjeta o en una lista, con su estado calculado por ti.</p>
    <ul>
      <li><b>Tarjetas o Lista</b>: las pestañas bajo el título cambian entre las tarjetas y una lista con un proyecto por línea, el nombre completo y columnas de estado, objetivo, responsable, personas, tareas hechas, abiertas, vencidas, horas, fechas y tus dimensiones. Haz clic en el título de una columna para ordenar por ella (otra vez para invertir), y en una fila para abrir el proyecto. <b>Columnas</b> (junto a Mostrar terminados) te deja marcar las columnas que quieres; Goose recuerda tu vista, tus columnas y tu orden.</li>
      <li>Cada tarjeta de proyecto muestra su <b>ruta</b>: la parte sólida es la parte de tareas hechas, la marca discontinua es dónde debería estar según el calendario, la bandera es la fecha de fin y los gansos son las personas del proyecto (un ganso es siempre una persona). Los proyectos <b>continuos</b> vuelan una etapa por trimestre: la bandera es llegar al número de tareas terminadas el trimestre pasado; el primer trimestre marca el ritmo.</li>
      <li>Abre un proyecto para ver su <b>Cuaderno</b>: notas de reuniones, decisiones y parámetros con fecha. Pasa el ratón por cualquier línea y haz clic en <b>Convertir en tarea</b> para convertirla en una tarea vinculada a la nota. Las decisiones se reúnen a la derecha.</li>
      <li>La página del proyecto también tiene una <b>bitácora de vuelo</b>: una columna por trimestre con las tareas terminadas, cuando el proyecto lleva más de un trimestre. Desmarca <b>Mostrar bitácora de vuelo</b> (encima del progreso) para ocultarla.</li>
      <li><b>Marcar como terminado</b> (en la página del proyecto) da por acabado un proyecto: pasa a Terminado, los gansos vuelan y el día queda anotado para la bitácora de vuelo de Estrategia. Si quedan tareas abiertas, eliges si terminarlas también. <b>Reabrir</b> lo deshace.</li>
      <li><b>Ajustes del proyecto</b> guarda las fechas, el estado, el color, el símbolo o la imagen, los objetivos vinculados y los valores por defecto (por ejemplo, la Prioridad) que heredan sus tareas.</li>
      <li><b>El estado</b> (Va bien, En riesgo, Desviado, En calma) se calcula con la misma regla que los objetivos; consulta <i>Estado: ¿va bien o no?</i>. <b>En pausa</b> y <b>Terminado</b> los pones tú: En pausa en los Ajustes del proyecto, y Terminado con <b>Marcar como terminado</b>. También puedes fijar a mano Va bien, En riesgo, Desviado o En calma en los Ajustes del proyecto.</li>
    </ul></> },
  status: { title: 'Estado: ¿va bien o no?', body: <>
    <p className="lead">Los objetivos y los proyectos usan las mismas palabras, los mismos colores y la misma regla.</p>
    <Dots items={[['good', 'Va bien', 'El trabajo avanza y no hay nada vencido.'], ['warn', 'En riesgo', 'Algo necesita atención: una tarea vencida o un retraso.'],
      ['bad', 'Desviado', 'Muy retrasado o muy por detrás.'], ['quiet', 'En calma', 'Nada va mal, pero no ha pasado nada en 15 días.'],
      ['done', 'Terminado', 'Acabado (100 %, o un proyecto marcado como terminado).'], ['idle', 'En pausa', 'Solo proyectos: aparcado por ahora.']]} />
    <ul>
      <li><b>Cómo se decide.</b> Goose comprueba de lo más grave a lo menos grave, y gana lo primero que se cumple:
        <ol className="hsteps">
          <li><b>Desviado</b> si ha pasado su fecha de fin sin terminar, una tarea lleva más de 14 días vencida o va más de 25 puntos por detrás del calendario.</li>
          <li>Si no, <b>En riesgo</b> si hay al menos una tarea vencida o va de 11 a 25 puntos por detrás del calendario.</li>
          <li>Si no, <b>En calma</b> si no ha pasado nada en 15 días o más: ninguna tarea creada o terminada, ninguna entrada del cuaderno.</li>
          <li>Si no, <b>Va bien</b>.</li>
        </ol></li>
      <li><b>Los puntos por detrás del calendario</b> solo se aplican a lo que tiene fecha de fin (proyectos con fecha de fin, objetivos con fecha de fin). Goose compara dos porcentajes: cuánto está hecho y cuánto tiempo ha pasado desde la fecha de inicio hasta la de fin. La diferencia son los puntos por detrás o por delante.
        <br />Ejemplo: del 1 de enero al 31 de diciembre, el 1 de julio ha pasado el 50 % del tiempo. Con el 40 % hecho, va 10 puntos por detrás del calendario (sigue yendo bien); con el 60 % hecho, 10 puntos por delante.</li>
      <li><b>Sin fecha de fin</b> (proyectos continuos, objetivos abiertos como «Mantener la satisfacción de los clientes») no hay plazo con el que ir por detrás, así que solo cuentan las tareas vencidas y la actividad. Su ritmo trimestral sigue apareciendo en la tarjeta y en la Travesía, a título informativo.</li>
      <li><b>En calma no es una alarma.</b> Un proyecto de soporte en calma puede significar simplemente que los clientes están contentos. Solo aparece cuando no hay nada vencido ni retrasado; un problema real siempre aparece antes.</li>
      <li><b>Pasa el ratón por un estado</b> para ver por qué, por ejemplo «1 tarea vencida, 13 puntos por delante del calendario (84 % de las tareas hechas, 71 % del tiempo transcurrido)».</li>
      <li><b>Fíjalo a mano</b> cuando sepas algo que los números no saben, como un retraso del cliente: en el formulario del objetivo o en los Ajustes del proyecto, elige Va bien, En riesgo, Desviado o En calma en lugar de Automático. Se queda como lo pongas hasta que vuelvas a Automático.</li>
      <li>En Estrategia, <b>el tiempo que hace</b> sobre cada objetivo sigue su estado: cielo despejado, nubes, tormenta, niebla cuando está en calma o atardecer cuando está terminado.</li>
    </ul></> },
  tasks: { title: 'Tareas', body: <>
    <p className="lead">Todas tus tareas en tres vistas.</p>
    <ul>
      <li><b>Lista</b>, agrupada por fecha de vencimiento, proyecto o Prioridad; <b>Tablero</b> por estado (arrastra una tarjeta entre Por hacer, En curso y Hechas); <b>Calendario</b> por días. Un día con muchas tareas muestra las primeras (las abiertas primero) y <b>+n más</b>, que abre el día entero; arrastra una tarea desde ahí para moverla.</li>
      <li>En la Lista, haz clic en el <b>Proyecto</b>, la <b>Prioridad</b> u otra dimensión de una tarea para cambiarla desde un desplegable, sin abrir la tarea. Elige la primera opción, «(del proyecto)», para volver al valor por defecto del proyecto.</li>
      <li><b>Tareas que se repiten</b>: en el panel de la tarea, <b>Repetir</b> ofrece cada día, cada día laborable, cada semana o cada dos, cada mes o cada año, o <b>Personalizado…</b> (cada pocos días, semanas, meses o años; qué días de la semana; contando desde la fecha de vencimiento o desde el día en que se hace; y cuándo termina). Cuando terminas una tarea que se repite, se crea la siguiente con la próxima fecha, el mismo proyecto, objetivo, personas, dimensiones y subtareas (sin marcar). ¿La terminaste tarde? Las fechas ya pasadas se saltan. El calendario muestra las próximas en tono claro. Para que deje de repetirse, pon Repetir en «No se repite» en la que está abierta.</li>
      <li>En el calendario, arrastra una tarea a otro día y elige <b>Mover aquí</b> o <b>Copiar aquí</b> (mantén pulsada Alt al soltar para copiar directamente). Desmarca «Preguntar si mover o copiar» para mover siempre.</li>
      <li><b>Nueva tarea</b> (barra superior) abre un borrador que solo se guarda cuando pulsas <b>Crear tarea</b>. Las tareas que ya existen se guardan mientras las editas.</li>
      <li>Una tarea de un proyecto <b>cuenta para los objetivos de ese proyecto</b> por sí sola: el panel de la tarea los muestra como <b>Objetivo: … (del proyecto)</b>, y la columna Objetivo de la lista muestra una etiqueta discontinua. Elige un objetivo en el panel solo para vincular la tarea a un objetivo propio.</li>
      <li>Apunta el <b>Tiempo dedicado</b> a cada tarea: Revisión y Análisis lo usan para mostrar a qué se te ha ido el tiempo.</li>
      <li>Una tarea vencida asignada a otra persona muestra <b>Ofrecer ayuda</b> arriba de su panel (consulta <i>Ningún ganso vuela solo</i>).</li>
      <li><b>Los comentarios</b> están al final del panel de la tarea y bajo cada entrada del cuaderno. Escribe <b>@</b> para mencionar a alguien, ahí y también en las descripciones de las tareas y en las entradas del cuaderno. La <b>campana</b> de la barra superior reúne lo que es para ti: menciones, comentarios en tus tareas y respuestas donde comentaste; también pueden llegarte por correo (consulta <i>Correos</i>). Quien puede ver la tarea lee sus comentarios; las personas invitadas leen, pero no escriben.</li>
      <li>Terminar una tarea hace que un ganso cruce la pantalla; terminar un proyecto o alcanzar un objetivo hace volar una V entera. Desactívalos en Tu perfil (tu foto, arriba a la derecha).</li>
      <li>Las etiquetas de colores como la <b>Prioridad</b> son dimensiones. Una etiqueta discontinua viene del valor por defecto del proyecto; una rellena está puesta en la propia tarea.</li>
    </ul></> },
  review: { title: 'Revisión', body: <>
    <p className="lead">Mira atrás una semana, un mes o cualquier periodo, y decide qué viene después.</p>
    <ul>
      <li>Elige el <b>periodo</b> arriba, con las mismas opciones que en Análisis: esta semana o la pasada, los últimos 7, 30 o 90 días, un mes, un trimestre o un año, todo, o tus propias fechas. Las flechas pasan al periodo anterior o al siguiente.</li>
      <li><b>Resumen para compartir</b> va primero. <b>Redactado</b>: Goose cuenta el periodo en unas pocas frases (qué se hizo y a qué se fue el tiempo, cómo avanzaron los objetivos y los proyectos, qué necesita atención, qué viene). <b>Lista</b>: los mismos datos en una lista sencilla. Puedes editar el texto antes de copiarlo; no se envía a ningún sitio. Marca <b>Incluir lo próximo</b> para añadir los días siguientes.</li>
      <li><b>Objetivos y proyectos</b>: cada objetivo con sus proyectos debajo (un proyecto con varios objetivos aparece bajo el primero), y después los proyectos sin objetivo. El punto es su estado. Para cada uno:
        <ul>
          <li><i>Progreso</i>: la parte de sus tareas hecha al final del periodo (la misma regla para objetivos y proyectos).</li>
          <li><i>Avance</i>: cuánto ha cambiado esa parte durante el periodo (el extremo más claro de la barra). <b>+</b> significa que ha crecido; <b>−</b> significa que se añadieron tareas nuevas más deprisa de lo que se terminaban.</li>
          <li><i>Tiempo</i>: las horas registradas en las tareas hechas en el periodo (o cuántas se hicieron, si nadie registra horas).</li>
        </ul></li>
      <li><b>Qué objetivos cuentan</b>: una tarea cuenta para todos los objetivos a los que sirve su proyecto, y además para cualquier objetivo al que esté vinculada directamente.</li>
      <li><b>Los proyectos en pausa</b> siempre aparecen, al final de su grupo, con la etiqueta En pausa y una barra rayada: su % muestra hasta dónde llegaron antes de la pausa. El resumen también los nombra.</li>
      <li><b>Tiempo por</b> reparte el tiempo por cualquier dimensión; elige varias para combinarlas (por ejemplo, Región × Cliente).</li>
      <li>En el lateral: <b>Se han pasado de fecha</b> (tareas vencidas, cada una con Hecha, El lunes que viene, +1 semana o Sin fecha a un clic), <b>Próximamente</b>, <b>Hechas</b> (las cinco últimas; o todas) y <b>Proyectos en calma</b>, donde no ha pasado nada.</li>
    </ul>
    <p className="hint">Una buena costumbre: abre Revisión cada viernes con «Esta semana».</p></> },
  insights: { title: 'Análisis', body: <>
    <p className="lead">Números y gráficos sobre tu trabajo.</p>
    <ul>
      <li>Elige un <b>periodo</b> arriba, con las mismas opciones que en Revisión: esta semana o la pasada, los últimos 7, 30 o 90 días, un mes, un trimestre o un año, todo, o tus propias fechas; las flechas pasan al periodo anterior o al siguiente. Todo lo de la página lo sigue: las cifras clave, el creador de gráficos y tu panel. Tu elección se recuerda.</li>
      <li>Cómo caen las tareas en un periodo: una tarea terminada cuenta el día en que se terminó; una abierta, en su fecha de vencimiento (o el día en que se creó, si no tiene). Las horas se registran por tarea, así que cuentan con su tarea.</li>
      <li>Cifras clave: tareas hechas y horas registradas en el periodo, cuántas de las tareas que vencen en el periodo están hechas, y qué está abierto y vencido ahora mismo.</li>
      <li>El <b>creador de gráficos</b> responde preguntas como «¿cuánto de nuestro tiempo se fue al norte de África?»: agrupa por objetivo, proyecto, estado, mes de vencimiento o cualquier dimensión, y cuenta tareas o suma horas. Por objetivo, cada tarea cuenta una sola vez: bajo su propio objetivo o, si no, bajo el objetivo de su proyecto. La Lente de arriba también filtra estos gráficos.</li>
      <li>Truco: las <b>horas</b> por proyecto dicen a qué se fue el tiempo con más honestidad que contar tareas, porque un correo rápido y un cálculo de tres días ya no pesan lo mismo. Agrupa por Prioridad u otra dimensión para ver adónde va el esfuerzo.</li>
      <li>El icono de <b>copiar</b> de cada gráfico lo pone en el portapapeles como imagen, con su título, fechas y leyenda, listo para pegarlo en un documento, una diapositiva o un correo.</li>
      <li><b>Guardar en el panel</b> conserva un gráfico; se actualiza solo cuando cambian las tareas, sigue el periodo que elijas y te acompaña en cualquier ordenador.</li>
      <li><b>Ve las tareas que hay detrás de un gráfico</b>: haz clic en un sector, una barra o una fila de su leyenda. Tareas se abre con exactamente esas tareas (el mismo periodo, proyectos y filtro que el gráfico), y una barra arriba dice de dónde vienen. <b>Volver a Análisis</b> te devuelve a tu gráfico; <b>Mostrar todas las tareas</b> lo quita.</li>
    </ul></> },
  team: { title: 'Equipo y compartir', body: <>
    <p className="lead">Trabajad juntos, mientras cada persona ve solo aquello en lo que participa.</p>
    <ul>
      <li><b>Niveles de acceso</b>:
        <ul>
          <li><i>Administrador</i>: todo, incluido invitar a personas.</li>
          <li><i>Gestor</i>: lo ve todo, crea objetivos y proyectos, revisa a cualquiera.</li>
          <li><i>Miembro</i>: trabaja en los proyectos en los que está y revisa sus propias tareas.</li>
          <li><i>Invitado</i>: puede mirar, pero no cambiar nada; por ejemplo, un cliente.</li>
        </ul></li>
      <li><b>Invitar a alguien</b> con su dirección de correo; entra cuando inicia sesión con ella.</li>
      <li><b>Los equipos</b> agrupan a personas. Comparte un proyecto con un equipo (Ajustes del proyecto) y todo el equipo está en el proyecto, incluidas las personas que se unan después. Quien lidera el equipo puede cambiar quién está en él.</li>
      <li><b>Quién trabaja en qué</b> cruza personas con proyectos. En cada celda:
        <ul>
          <li><b>★ 3</b>: tareas abiertas de las que es responsable (asignadas a esa persona).</li>
          <li><b>○ 2</b>: tareas abiertas en las que colabora.</li>
          <li><i>Borde grueso</i>: lleva el proyecto.</li>
          <li><i>Con color</i>: está en el proyecto (añadida directamente o a través de uno de sus equipos).</li>
          <li><i>Discontinuo</i>: no está en el proyecto, pero trabaja en algunas de sus tareas.</li>
        </ul>
        Cuanto más oscura la celda, más ocupada está esa persona ahí. <b>Total</b> suma cada fila y cada columna; las tareas sin proyecto no están en la tabla, pero la tarjeta de la persona sí las cuenta.</li>
      <li><b>Las tarjetas de persona</b> cuentan las tareas de cada persona de las que es responsable (★), en las que colabora (○), vencidas, y las hechas y las horas de los últimos 30 días. Sus proyectos se ven exactamente igual que su fila en Quién trabaja en qué. Pasa el ratón por un proyecto para ver los detalles en palabras.</li>
      <li><b>Copia como imagen</b> con el botón de copiar a la derecha de las pestañas (la tabla Quién trabaja en qué entera, incluso la parte que tendrías que desplazar) o en una tarjeta de persona. Pégala en un correo, un documento o una diapositiva. La imagen sale sobre blanco con la fecha de hoy y se crea en tu navegador: no se envía a ningún sitio.</li>
      <li>¿Trabajas por tu cuenta? Activa el <b>modo individual</b> en Tu perfil (tu foto, arriba a la derecha) para ocultar todo lo relativo a personas y equipos.</li>
    </ul></> },
  help: { title: 'Ningún ganso vuela solo', body: <>
    <p className="lead">Cuando un ganso está herido o cansado, otros dos salen de la formación y se quedan con él hasta que puede volver a volar. Goose hace lo mismo con las personas que se quedan atrás.</p>
    <h3 className="hh">Quién se queda atrás</h3>
    <ul>
      <li>Alguien <b>se queda atrás</b> cuando tiene tareas vencidas: pasada su fecha y sin hacer.</li>
      <li>En Estrategia, en la vista <b>Travesía</b>, su ganso va al final de la bandada con un <b>!</b> rojo, y la línea bajo el mapa dice «Se quedan atrás: …».</li>
      <li>No es una clasificación. Muestra dónde vendría bien una mano.</li>
    </ul>
    <h3 className="hh">Ofrecer ayuda</h3>
    <ul>
      <li><b>Desde la Travesía:</b> haz clic en un ganso rezagado (o en <b>Ofrecer ayuda</b> en la línea bajo el mapa). Un panel lista las tareas vencidas de esa persona en el objetivo, cuánto retraso lleva cada una y quién está ayudando ya. Pulsa <b>Ofrecer ayuda</b> en una tarea.</li>
      <li><b>Desde una tarea:</b> abre una tarea vencida asignada a otra persona. Una franja arriba dice que está vencida, con <b>Ofrecer ayuda</b>.</li>
      <li>La ayuda va a la persona responsable de la tarea. Cualquiera que pueda ver la tarea puede ofrecerla, salvo las personas invitadas.</li>
    </ul>
    <h3 className="hh">Responder a un ofrecimiento</h3>
    <ul>
      <li>El ofrecimiento llega a la <b>campana</b> (barra superior), con <b>Aceptar</b> y <b>No, gracias</b> a mano. También aparece arriba de la tarea.</li>
      <li><b>Aceptar</b> hace que quien ayuda pase a colaborar en la tarea, para que podáis trabajar en ella juntos. <b>No, gracias</b> simplemente cierra el ofrecimiento; nadie recibe un reproche.</li>
      <li>Quien ayuda recibe la respuesta en su campana.</li>
      <li>Quien ayuda puede <b>Retirar</b> un ofrecimiento, o <b>Dejar de ayudar</b> más adelante, desde la tarea o desde el panel.</li>
    </ul>
    <h3 className="hh">Lo que ves</h3>
    <ul>
      <li>Quienes ayudan vuelan junto al ganso rezagado como <b>gansos acompañantes</b>, con su foto. Un acompañante tenue es un ofrecimiento aún sin respuesta.</li>
      <li>En cuanto alguien ayuda, el <b>!</b> rojo pasa a ser un <b>♥</b> verde, y la línea bajo el mapa dice quién está ayudando.</li>
      <li>Cuando las tareas vencidas están hechas, el ganso alcanza a la bandada y los acompañantes vuelven a su sitio.</li>
    </ul>
    <p className="hint">No aparece en el modo individual, donde no hay nadie más a quien ayudar.</p></> },
  holidays: { title: 'Festivos y días libres', body: <HolidaysHelpEs /> },
  emails: { title: 'Correos', body: <EmailsHelpEs /> },
  lens: { title: 'La Lente y las dimensiones', body: <>
    <p className="lead">La Lente es la barra de filtros bajo la barra superior. Lo que elijas en ella filtra todas las pantallas a la vez.</p>
    <ul>
      <li>Filtra por persona, equipo, <b>objetivo</b>, proyecto, Prioridad o cualquier otra dimensión. Un objetivo muestra sus propias tareas, las de sus subobjetivos y las de sus proyectos vinculados (las mismas tareas que cuenta su progreso); <b>Sin objetivo</b> muestra el trabajo que no está unido a ningún objetivo; <b>Quitar filtros</b> la deja como estaba. Las tareas nuevas siguen a la Lente (su proyecto y su persona).</li>
      <li><b>Dimensiones</b> (botón a la derecha de la Lente) son etiquetas compartidas como Prioridad, Región o Cliente. Añade las tuyas, cámbiales el nombre y elige colores.</li>
      <li>Pon valores por defecto en cada proyecto; sus tareas los heredan, salvo que una tarea tenga los suyos.</li>
    </ul></> },
  data: { title: 'Exportar, importar y copia de seguridad', body: <>
    <p className="lead">Todo se guarda mientras trabajas. El botón <b>Datos</b> de la barra superior (para quien gestiona o administra) saca una copia o trae trabajo de fuera.</p>
    <ul>
      <li><b>Exporta</b> un libro de Excel (hojas de Objetivos, Proyectos y Tareas) o archivos CSV, para informes o para editar en bloque.</li>
      <li><b>Importa</b> de nuevo ese libro, o archivos CSV: las filas conservan su ID, así que los cambios actualizan los elementos correctos y las filas sin ID se añaden. Ves qué va a cambiar antes de que se guarde nada, e importar nunca borra.</li>
      <li><b>La copia de seguridad completa</b> guarda todo el espacio de trabajo, incluidos cuadernos, dimensiones y equipos, en un solo archivo. Al restaurarla se crea un espacio de trabajo nuevo, así que nunca sobrescribe el que tienes.</li>
    </ul></> },
};
