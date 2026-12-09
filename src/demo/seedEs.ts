/**
 * The prototype's sample data in Spanish: the same consultancy, with its projects, tasks, notebook
 * entries and comments translated. Used when the prototype opens in Spanish (each language keeps its
 * own copy of the sample data in the browser, so switching shows the data in that language).
 * People's names stay as they are.
 */
type Row = Record<string, unknown>;

const ES: Record<string, string> = {
  // workspace, titles, teams, dimensions
  'Rivas Geoscience (sample)': 'Rivas Geoscience (ejemplo)', 'Senior Geoscientist': 'Geocientífico sénior', 'Project Manager': 'Jefa de proyecto',
  'Reservoir Engineer': 'Ingeniero de yacimientos', Geomodeller: 'Modeladora geológica', 'Business Development, North Africa': 'Desarrollo de negocio, norte de África',
  'Client contact, ENAGAS': 'Contacto del cliente, ENAGAS', 'Geoscience consulting': 'Consultoría geocientífica', 'North Africa BD': 'Negocio norte de África',
  'Training and support': 'Formación y soporte', Region: 'Región', Client: 'Cliente', 'North Africa': 'Norte de África', Europe: 'Europa',
  'Latin America': 'Latinoamérica', 'Middle East': 'Oriente Medio', Internal: 'Interno', 'Cairo University': 'Universidad de El Cairo',
  // projects
  'Neag field study': 'Estudio del campo Neag', 'Cardon IV final model': 'Modelo final Cardon IV', 'Genel interim study': 'Estudio intermedio Genel',
  'IGME basin review': 'Revisión de cuenca IGME', 'Client support': 'Soporte a clientes', 'Improving tNavigator workflows': 'Mejora de los flujos de tNavigator',
  'ENAGAS training': 'Formación ENAGAS', 'EAGE Annual 2027': 'EAGE Annual 2027', 'Tunis pilot study': 'Estudio piloto en Túnez',
  'North Africa business development': 'Desarrollo de negocio en el norte de África',
  // history tasks and their endings
  'Fracture logs QC': 'Control de calidad de registros de fracturas', 'Formation tops picking': 'Picado de topes de formación', 'Core description': 'Descripción de testigos',
  'Well correlation': 'Correlación de pozos', 'Weekly call with Cairo University': 'Llamada semanal con la Universidad de El Cairo', 'DFN parameters': 'Parámetros DFN',
  'Image log interpretation': 'Interpretación de registros de imagen', 'Structural model update': 'Actualización del modelo estructural', 'Fault seal analysis': 'Análisis de sello de fallas',
  'Property modelling': 'Modelado de propiedades', 'History match check': 'Revisión del ajuste histórico', 'Report chapter': 'Capítulo del informe',
  'Interim volumetrics': 'Volumetría intermedia', 'Seismic interpretation': 'Interpretación sísmica', 'Uncertainty runs': 'Simulaciones de incertidumbre', 'Interim report': 'Informe intermedio',
  'Basin model': 'Modelo de cuenca', 'Burial history': 'Historia de enterramiento', 'Source rock maps': 'Mapas de roca madre', 'Final presentation': 'Presentación final',
  'Answer tNavigator ticket': 'Responder a una incidencia de tNavigator', 'Licence question': 'Consulta sobre licencias', 'Remote session': 'Sesión remota', 'Monthly call': 'Llamada mensual',
  'Bug report to developers': 'Informe de error a desarrollo', 'Python script for well tops': 'Script de Python para topes de pozo', 'Workflow template': 'Plantilla de flujo de trabajo',
  'Training video': 'Vídeo de formación', 'Macro clean-up': 'Limpieza de macros', 'Documentation page': 'Página de documentación', 'Training session': 'Sesión de formación',
  'Exercise data set': 'Datos para ejercicios', 'Course notes': 'Apuntes del curso', 'Feedback survey': 'Encuesta de valoración',
  'Meeting with Mauritania Corporation': 'Reunión con Mauritania Corporation', 'Proposal draft': 'Borrador de propuesta', 'Follow-up email': 'Correo de seguimiento',
  'Visit to Alexandria': 'Visita a Alejandría', 'Market notes': 'Notas de mercado',
  'part 2': 'parte 2', 'follow-up': 'seguimiento', v2: 'v2', review: 'revisión',
  // open tasks and subtasks
  'DFN model v1': 'Modelo DFN v1', 'Fracture sets': 'Familias de fracturas', 'Intensity logs': 'Registros de intensidad', Upscaling: 'Escalado',
  'Static model': 'Modelo estático', 'Send fracture logs to Karim': 'Enviar los registros de fracturas a Karim', 'Final report': 'Informe final',
  'Client workshop in Cairo': 'Taller con el cliente en El Cairo', 'Answer tNavigator ticket from Repsol': 'Responder a la incidencia de tNavigator de Repsol',
  'Weekly planning': 'Planificación semanal', 'Check overdue tasks': 'Revisar las tareas vencidas', 'Plan the week': 'Planificar la semana', 'Update FAQ page': 'Actualizar la página de preguntas frecuentes',
  'Workflow for DFN upscaling': 'Flujo de trabajo para el escalado DFN', 'Tutorial: page layout': 'Tutorial: maquetación de página', 'Benchmark new release': 'Pruebas de la nueva versión',
  'Review training videos': 'Revisar los vídeos de formación', 'Training day 3': 'Día 3 de formación', 'Translate course notes': 'Traducir los apuntes del curso',
  'Chapter 1': 'Capítulo 1', 'Chapter 2': 'Capítulo 2', 'Chapter 3': 'Capítulo 3', Certificates: 'Certificados', 'Submit abstract': 'Enviar el resumen', Poster: 'Póster',
  'Book travel': 'Reservar el viaje', 'Data review for the pilot': 'Revisión de datos para el piloto', 'Meeting in Alexandria': 'Reunión en Alejandría',
  'Proposal for ONHYM': 'Propuesta para ONHYM', 'Price list 2027': 'Tarifas 2027', 'Paper outline: DFN calibration': 'Esquema del artículo: calibración DFN',
  'Draft figures': 'Borrador de las figuras', 'First full draft': 'Primer borrador completo', 'Literature review for paper 2': 'Revisión bibliográfica para el artículo 2',
  'Methods section': 'Sección de métodos', 'Figures for paper 2': 'Figuras del artículo 2', 'Submit both papers': 'Enviar los dos artículos',
  // goals
  'Grow our presence in North Africa': 'Crecer en el norte de África', 'Present at EAGE Morocco': 'Presentar en EAGE Marruecos',
  'Sign two new North African clients': 'Firmar dos clientes nuevos en el norte de África', 'Make tNavigator workflows easier for European clients': 'Facilitar los flujos de tNavigator a los clientes europeos',
  'Ongoing: fewer support tickets and more self-service material.': 'Continuo: menos incidencias de soporte y más material de autoservicio.',
  'Deliver every consulting study on time': 'Entregar a tiempo todos los estudios de consultoría', 'Write two technical papers': 'Escribir dos artículos técnicos',
  // notebook lines
  'Call with Cairo University': 'Llamada con la Universidad de El Cairo', 'Agree on formation tops by Friday': 'Acordar los topes de formación antes del viernes',
  'Use DFN v2 parameters for the base case': 'Usar los parámetros DFN v2 en el caso base', 'Core photos uploaded to the shared drive': 'Fotos de testigos subidas a la unidad compartida',
  'Day 2 went well; more exercises on well correlation next time': 'El día 2 fue bien; la próxima vez, más ejercicios de correlación de pozos',
  'Publish workflow templates monthly': 'Publicar plantillas de flujos de trabajo cada mes', 'Call with ONHYM': 'Llamada con ONHYM',
  'They want a pilot study on one field first': 'Quieren primero un estudio piloto en un campo',
  '@Sam Rivas can you size the effort for the pilot?': '@Sam Rivas, ¿puedes estimar el esfuerzo del piloto?',
  // comments, offers of help, days off, calendars
  'Fracture sets are in. The intensity logs need the new formation tops first.': 'Las familias de fracturas ya están. Los registros de intensidad necesitan antes los nuevos topes de formación.',
  '@Sam Rivas can we use the v2 parameters for the base case? See the decision in the notebook.': '@Sam Rivas, ¿podemos usar los parámetros v2 en el caso base? Mira la decisión en el cuaderno.',
  'Any news on these? The client asked again this morning.': '¿Alguna novedad? El cliente ha vuelto a preguntar esta mañana.',
  'Room 2.14 is booked, projector included.': 'La sala 2.14 está reservada, con proyector.',
  'They also want a short summary in Arabic for their board. @Lucía Navarro can we budget it?': 'También quieren un resumen breve en árabe para su consejo. @Lucía Navarro, ¿podemos presupuestarlo?',
  'Yes, I will add it to the offer. @Sam Rivas please confirm the date for the tops.': 'Sí, lo añado a la oferta. @Sam Rivas, confirma la fecha de los topes, por favor.',
  'Draft looks good; two remarks on pricing.': 'El borrador está bien; dos comentarios sobre el precio.',
  'I have the logs open anyway': 'Tengo los registros abiertos de todas formas', 'I can take the last two videos': 'Puedo encargarme de los dos últimos vídeos',
  'Madrid city': 'Ciudad de Madrid', Egypt: 'Egipto', 'EAGE workshop in Paris': 'Taller EAGE en París', Holiday: 'Vacaciones', 'Medical appointment': 'Cita médica', 'Summer holiday': 'Vacaciones de verano', 'Long weekend': 'Puente', Christmas: 'Navidad',
};

/** "Core description (follow-up)" → "Descripción de testigos (seguimiento)"; several lines are translated one by one. */
const tr = (s: unknown): unknown => {
  if (typeof s !== 'string' || !s) return s;
  if (s.includes('\n')) return s.split('\n').map(l => tr(l)).join('\n');
  if (ES[s]) return ES[s];
  const m = s.match(/^(.*) \(([^)]*)\)$/);
  return m && ES[m[1]] ? `${ES[m[1]]} (${ES[m[2]] ?? m[2]})` : s;
};

/** Which fields of which tables hold words to translate. */
const FIELDS: Record<string, string[]> = {
  workspaces: ['name'], profiles: ['title'], workspace_members: ['title'], teams: ['name'], fields: ['name'], field_options: ['label'],
  projects: ['name'], tasks: ['title'], subtasks: ['title'], goals: ['title', 'notes'], notes: ['body'], comments: ['body'],
  mention_events: ['excerpt'], help_offers: ['message'], holiday_calendars: ['name'], days_off: ['note'],
};

export function toSpanish(t: Record<string, Row[]>): Record<string, Row[]> {
  for (const [table, cols] of Object.entries(FIELDS))
    for (const r of t[table] ?? []) {
      if (table === 'fields' && r.builtin) continue;              // Priority: the app translates it on screen
      if (table === 'field_options' && t.fields?.some(f => f.id === r.field_id && f.builtin)) continue;
      for (const c of cols) r[c] = tr(r[c]);
    }
  return t;
}
