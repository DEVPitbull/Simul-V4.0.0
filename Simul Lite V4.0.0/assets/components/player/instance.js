import { mountPlayer } from './loader.js';

const lugar = document.getElementById('playerMount');
const player = await mountPlayer(lugar);



export { player };