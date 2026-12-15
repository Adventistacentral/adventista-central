// Perfiles: qué ve cada uno al entrar con su contraseña.
const ruta = (d) => ({ key: 'ruta', label: 'Ruta', icon: 'map', title: 'Ruta', desc: d });
const juntas = (d) => ({ key: 'juntas', label: 'Juntas', icon: 'users', title: 'Juntas', desc: d });
const avisos = (d) => ({ key: 'avisos', label: 'Avisos', icon: 'bell', title: 'Avisos', desc: d });
const espec = { key: 'espec', label: 'Espec.', icon: 'award', title: 'Especialidades', desc: 'Cuándo, dónde y qué especialidad se va a realizar.' };
const conexion = (d) => ({ key: 'conexion', label: 'Conexión', icon: 'library', title: 'Conexión Bíblica', desc: d });

const iglesia = (edit) => [
  ruta(edit ? 'Sube la ruta de Aventureros, Conquistadores, Guías Mayores e Iglesia en PDF o Word.' : 'La ruta de la iglesia: lo que viene durante todo el año.'),
  juntas(edit ? 'Agrega juntas con fecha, título y tema. Se avisan solas a Iglesia, Clubes o Todos.' : 'Las juntas programadas, con su fecha y su tema.'),
  avisos(edit ? 'Envía avisos a Iglesia, Clubes o Todos, como una notificación.' : 'Los avisos de la iglesia y de los clubes.'),
];
const club = (name, who, theme, logo, kind, edit) => ({
  name, who, theme, logo, edit,
  menu: kind === 'guias'
    ? [ruta('Lo que toca hacer este año, con fecha y actividad.'), conexion('El libro que estudias este año, completo.'), avisos('Avisos del director y del administrador de clubes.')]
    : [ruta('La ruta del año: fecha y actividad. Te avisamos 7 días antes.'), espec, conexion('El libro que se estudia este año, completo.'), avisos('Avisos del director y del administrador de clubes.')],
});

export const PROFILES = {
  admin: { name: 'Adventista Central', who: 'Administrador', theme: 'gold', logo: '/central.png', edit: true, menu: iglesia(true) },
  iglesia: { name: 'Adventista Central', who: 'Iglesia', theme: 'gold', logo: '/central.png', edit: false, menu: iglesia(false) },
  admin_clubes: { name: 'Club Delfines', who: 'Administrador de clubes', theme: 'cyan', logo: '/delfines.png', edit: true, menu: [
    ruta('Las rutas de los clubes. Aquí subes la de Guías Mayores.'), espec,
    conexion('Los libros de conexión bíblica de cada club.'), avisos('Envía avisos a los clubes.')] },
  miembro_aventureros: club('Aventureros', 'Miembro', 'purple', '/aventureros.png', 'a', false),
  miembro_conquistadores: club('Conquistadores', 'Miembro', 'red', '/conquistadores.png', 'c', false),
  miembro_guias: club('Guías Mayores', 'Miembro', 'blue', '/guias.png', 'guias', false),
  director_aventureros: club('Aventureros', 'Director', 'purple', '/aventureros.png', 'a', true),
  director_conquistadores: club('Conquistadores', 'Director', 'red', '/conquistadores.png', 'c', true),
  director_guias: club('Guías Mayores', 'Director', 'blue', '/guias.png', 'guias', true),
};
export const profileKey = (s) => (s.club ? `${s.role}_${s.club}` : s.role);
