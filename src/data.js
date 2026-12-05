import { Platform } from 'react-native';
// Pon aquí la dirección de tu servidor en Render
// En la web, frontend y API se sirven desde el mismo dominio.
export const API_URL = process.env.EXPO_PUBLIC_API_URL || '';
export const SERIF = Platform.select({ ios: 'Georgia', android: 'serif', default: 'Georgia, serif' });
export const themeFor = (d) => d
  ? { bg: '#000', fg: '#F4F4F6', sub: '#9A9AA3', bar: '#0E0E10', line: '#26262B' }
  : { bg: '#FFF', fg: '#16161A', sub: '#6B6B73', bar: '#F4F4F6', line: '#E4E4E8' };

const noti = (d) => ({ key: 'noti', label: 'Avisos', title: 'Notificaciones', icon: 'notifications-outline', desc: d });
const ruta = (d) => ({ key: 'ruta', label: 'Ruta', title: 'Ruta', icon: 'map-outline', desc: d });
const espec = { key: 'espec', label: 'Especialidades', title: 'Especialidades', icon: 'ribbon-outline', desc: 'Las especialidades que vas a realizar o que quieres realizar.' };
const unif = { key: 'unif', label: 'Uniforme', title: 'Uniforme', icon: 'shirt-outline', desc: 'Consulta todo sobre el uniforme.' };
const bib = (d) => ({ key: 'bib', label: 'Biblia', title: 'Conexión bíblica', icon: 'library-outline', desc: d });
const cuad = (d) => ({ key: 'cuad', label: 'Cuadernillo', title: 'Cuadernillo', icon: 'book-outline', desc: d });

export const GROUPS = {
  central: { name: 'Adventista Central', logo: require('../assets/central.png'), light: '#9A6B00', dark: '#E0B13A', menu: [
    cuad('Junta para rellenar el cuadernillo.'),
    { key: 'ruta', label: 'Rutas', title: 'Rutas', icon: 'map-outline', desc: 'La ruta de la iglesia: lo que viene durante todo el año.' },
    { key: 'juntas', label: 'Juntas', title: 'Juntas', icon: 'people-outline', desc: 'Las juntas programadas en un día fijo.' },
    noti('Avisos de las juntas programadas y de lo que viene en la ruta.')] },
  aventureros: { name: 'Aventureros', logo: require('../assets/aventureros.png'), light: '#6B3FA0', dark: '#B38CE6', menu: [
    ruta('La ruta de lo que pasa este año en el club.'), espec, unif,
    bib('Los libros que se estudian este año, de la Biblia y otros.'),
    noti('Avisos de la ruta, de las especialidades, del cuadernillo y de la conexión bíblica.')] },
  conquistadores: { name: 'Conquistadores', logo: require('../assets/conquistadores.png'), light: '#8C7A4B', dark: '#D2BE8A', menu: [
    cuad('Junta para rellenar el cuadernillo.'), ruta('La ruta de lo que pasa este año en el club.'), espec, unif,
    bib('Los libros que se estudian este año, de la Biblia y otros.'),
    noti('Avisos de la ruta, de las especialidades, del cuadernillo y de la conexión bíblica.')] },
  guias: { name: 'Guías Mayores', logo: require('../assets/guias.png'), light: '#2F6B4F', dark: '#6FBF98', menu: [
    ruta('Lo que toca hacer este año.'),
    bib('Los libros que estudias este año, sean o no de la Biblia.'),
    noti('Lo que viene en la ruta y un recordatorio para estudiar tu conexión bíblica.')] },
};
export const CLUBS = ['aventureros', 'conquistadores', 'guias'];
export const DELFINES_LOGO = require('../assets/delfines.png');
