//declaracion de variables y objetos a usar
const celdas = document.querySelectorAll('.tablero-div');
const juego = {
	turnoX : true,
	estadoX : {ganadas: 0, perdidas: 0},
	estadoO : {ganadas: 0, perdidas: 0},
	modoActual : 'player',
	fichaHumano : 'X',
	fichaInicialPvP : 'X',
	FindeJuego : false,
	turnoIA : false,
	temporizadorIA : null,
}
const selecModo = document.getElementById('modo');
const inputX = document.getElementById('nombreX');
const inputO = document.getElementById('nombreO');
const ganaX = document.getElementById('ganadasX');
const pierdeX = document.getElementById('perdidasX');
const ganaO = document.getElementById('ganadasO');
const pierdeO = document.getElementById('perdidasO');
const panelX = document.getElementById('panelX');
const panelO = document.getElementById('panelO');
const lineaGanadora = document.getElementById('lineaGanadora');
const btnX = document.getElementById('btnX');
const btnO = document.getElementById('btnO');

const combinacionesGanadoras = [[0, 1, 2],[3, 4, 5],[6, 7, 8],[0, 3, 6],[1, 4, 7],[2, 5, 8],[0, 4, 8],[2, 4, 6]];

const estilosLinea = [
    // Horizontales
    { top: '65px', left: '65px', width: '220px', transform: 'none' },
    { top: '175px', left: '65px', width: '220px', transform: 'none' },
    { top: '285px', left: '65px', width: '220px', transform: 'none' },
    // Verticales
    { top: '65px', left: '65px', width: '220px', transform: 'rotate(90deg)' },
    { top: '65px', left: '175px', width: '220px', transform: 'rotate(90deg)' },
    { top: '65px', left: '285px', width: '220px', transform: 'rotate(90deg)' },
    // Diagonales
    { top: '65px', left: '65px', width: '311px', transform: 'rotate(45deg)' },
    { top: '65px', left: '285px', width: '311px', transform: 'rotate(135deg)' }
];

function actualizarInterfazJugador() {
    const esContraIA = juego.modoActual !== 'player';

    if (!esContraIA) {
        inputX.disabled = false;
        inputO.disabled = false;

        panelX.classList.remove('bloqueado-com');
        panelO.classList.remove('bloqueado-com');

        if (inputX.value === 'La IA') inputX.value = '';
        if (inputO.value === 'La IA') inputO.value = '';

        inputX.placeholder = 'Ingresa tu nombre';
        inputO.placeholder = 'Ingresa tu nombre';
        return;
    }
	
    if (juego.fichaHumano === 'X') {
        // Humano es X -> panelX libre, panelO bloqueado como COM
        inputX.disabled = false;
        panelX.classList.remove('bloqueado-com');
        if (inputX.value === 'La IA') inputX.value = '';
        inputX.placeholder = 'Ingresa tu nombre';

        inputO.value = 'La IA';
        inputO.disabled = true;
        panelO.classList.add('bloqueado-com');
        panelO.classList.remove('activo');
    } else {
        // Humano es O -> panelO libre, panelX bloqueado como COM
        inputO.disabled = false;
        panelO.classList.remove('bloqueado-com');
        if (inputO.value === 'La IA') inputO.value = '';
        inputO.placeholder = 'Ingresa tu nombre';

        inputX.value = 'La IA';
        inputX.disabled = true;
        panelX.classList.add('bloqueado-com');
        panelX.classList.remove('activo');
    }
}
function validarNombre(){
	const nombreX = inputX.value.trim();
	const nombreO = inputO.value.trim();
	if(juego.modoActual === 'player'){
		return nombreX !== '' && nombreO !== '';
	}
	if(juego.fichaHumano === 'X'){
		return nombreX !== '';
	}
	return nombreO !== '';
}
function actualizarTurno() {
	if(juego.FindeJuego)return;
    if (juego.turnoX) {
        panelX.classList.toggle('activo', !panelX.classList.contains('bloqueado-com'));
        panelO.classList.remove('activo');
        btnX.classList.add('seleccionado');
        btnO.classList.remove('seleccionado');
    } else {
        panelO.classList.toggle('activo', !panelO.classList.contains('bloqueado-com'));
        panelX.classList.remove('activo');
        btnO.classList.add('seleccionado');
        btnX.classList.remove('seleccionado');
    }
}
//creamos funcion para impedir cambiar de ficha despues de comenzar el juego
function cambiarTurnoInicial(esX) {
    const tableroVacio = Array.from(celdas).every(celda => celda.textContent === '');
    if (!tableroVacio) {
        alert("No puedes cambiar quién empieza con una partida en curso. Termina o reinicia el juego.");
        return;
    }
    juego.turnoX = esX;
    actualizarTurno();
}
actualizarTurno();
function colocarFicha(celda, jugador){
	celda.textContent = jugador;
    celda.classList.add(jugador);
}
function comprobarResultados(){
	const indiceGanador = obtenerIndiceGanador();
    if (indiceGanador !== -1){
        const nombreGanador = juego.turnoX ? inputX.value : inputO.value;
        mostrarLinea(indiceGanador);
		if (juego.turnoX){
            juego.estadoX.ganadas++;
            juego.estadoO.perdidas++;
        }else{
            juego.estadoX.perdidas++;
            juego.estadoO.ganadas++;
        }
		juego.FindeJuego = true;
        actualizarMarcador();
		setTimeout(() => {
			alert(`¡El GANADOR es.. ${nombreGanador}!`);
			reiniciarJuego();
        }, 350);
        return true;
   }
	if (verificarEmpate()){
		juego.FindeJuego = true;
       setTimeout(() => {
          alert('¡Empate!');
          reiniciarJuego();
       }, 100);
       return true;
    }
	return false;
}
//funcion para el juego de player vs player
function jugarPvP(celda){
	if(juego.FindeJuego)return;
	if(celda.textContent !== '')return;
	const jugador = juego.turnoX ? 'X' : 'O';
    colocarFicha(celda, jugador);
	if(comprobarResultados())return;
	juego.turnoX = !juego.turnoX;
	actualizarTurno();
}
//funcion para saber que ia escoge el jugador
function SeleccionIA(){
	switch (juego.modoActual){
			case 'easy':
				IAEasy();
				break;
			case 'medium':
				IAMedium();
				break;
			case 'difficult':
				IADifficult();
				break;
		}
}
function jugarIa(celda){
	if(juego.FindeJuego || juego.turnoIA)return;
	if(celda.textContent !== '')return;
	colocarFicha(celda, juego.fichaHumano);
	if(comprobarResultados())return;
	juego.turnoIA = true;
	juego.turnoX = juego.fichaHumano !== 'X';
	actualizarTurno();
	juego.temporizadorIA = setTimeout(() => {
		juego.temporizadorIA = null;
		SeleccionIA();
		if(comprobarResultados()){
			juego.turnoIA = false;
			return;
		}
		juego.turnoX = juego.fichaHumano === 'X';
		actualizarTurno();
		juego.turnoIA = false;
	}, 600);
}
celdas.forEach(celda =>{
    celda.addEventListener('click',()=>{
	if(!validarNombre()){
		alert("!Debes completar los campos de ingresar nombres para inciar el juego¡");
		return;
	}
        switch (juego.modoActual){
			case 'player':
				jugarPvP(celda);
				break;
			case 'easy':
			case 'medium':
			case 'difficult':
				jugarIa(celda);
				break;
		}
    });
});
function iniciarJuego(){
	juego.FindeJuego = false;
	if(juego.modoActual === 'player'){
		juego.turnoX = juego.fichaInicialPvP === 'X';
	}else if(juego.modoActual !== 'player'){
		juego.turnoX = true;
		if(juego.fichaHumano === 'O' && validarNombre()){
			SeleccionIA();
			juego.turnoX = false;
		}
	}
	actualizarTurno();
}
function buscarJugada(ficha){
	for(let combinacion of combinacionesGanadoras){
		let contador = 0;
		let posicionVacia = null;
		for(let indice of combinacion){
			if(celdas[indice].textContent === ficha){
				contador++;
			}
			if(celdas[indice].textContent === ''){
				posicionVacia = indice;
			}
		}
		if(contador === 2 && posicionVacia !== null){
			return posicionVacia;
		}
	}
	return null;
}
function obtenerIndiceGanador(){
    for (let i = 0; i < combinacionesGanadoras.length; i++) {
        const [a, b, c] = combinacionesGanadoras[i];
        if (celdas[a].textContent && 
            celdas[a].textContent === celdas[b].textContent &&
            celdas[a].textContent === celdas[c].textContent) {
            return i;
        }
    }
    return -1;
}

function mostrarLinea(indice) {
    const estilo = estilosLinea[indice];
    lineaGanadora.style.top = estilo.top;
    lineaGanadora.style.left = estilo.left;
    lineaGanadora.style.transform = estilo.transform;
    lineaGanadora.style.width = estilo.width;
}

function verificarEmpate(){
    return Array.from(celdas).every(celda => celda.textContent !== '');
}

function actualizarMarcador(){
    ganaX.textContent = juego.estadoX.ganadas;
    pierdeX.textContent = juego.estadoX.perdidas;
    ganaO.textContent = juego.estadoO.ganadas;
    pierdeO.textContent = juego.estadoO.perdidas;
}

function reiniciarJuego(){
	clearTimeout(juego.temporizadorIA);
	juego.temporizadorIA = null;
	juego.turnoIA = false;
    celdas.forEach(celda => {
        celda.textContent = '';
        celda.classList.remove('X', 'O');
    });
    lineaGanadora.style.width = '0';
	iniciarJuego();
}
//cambio del selector contra IA
function seleccionarFichaHumano(ficha) {
    const tableroVacio = Array.from(celdas).every(celda => celda.textContent === '');
    if (!tableroVacio) {
        alert("No puedes cambiar quién empieza con una partida en curso. Termina o reinicia el juego.");
        return;
    }
    if(juego.modoActual === 'player'){
		juego.fichaInicialPvP = ficha;
	}else{
		juego.fichaHumano = ficha;
	}
    actualizarInterfazJugador();
    iniciarJuego();
}
//funciones de la ia con si dificultad
//facil coloca ficha en posicion aleatoria
function IAEasy(){
	const fichaIa = juego.fichaHumano === 'X' ? 'O' : 'X';
	const libres = Array.from(celdas).filter(celda => celda.textContent === '');
	if(libres.length === 0)return;
	const posicion = Math.floor(Math.random()*libres.length);
	colocarFicha(libres[posicion], fichaIa);
}
//medio bloquea al jugador los intento de ganar
function IAMedium(){
	const fichaIa = juego.fichaHumano === 'X' ? 'O' : 'X';
	const posicion = buscarJugada(juego.fichaHumano);
	if(posicion !== null){
		colocarFicha(celdas[posicion], fichaIa);
	}else{
		IAEasy();
	}
}
//dificil busca ganar o bloquear al jugador, caso contario juega aleatoriamente
function IADifficult(){
	const fichaIa = juego.fichaHumano === 'X' ? 'O' :'X';
	const ganar = buscarJugada(fichaIa);
	if(ganar !== null){
		colocarFicha(celdas[ganar], fichaIa);
		return;
	}
	const bloquear = buscarJugada(juego.fichaHumano);
	if(bloquear !== null){
		colocarFicha(celdas[bloquear],fichaIa);
		return;
	}
	IAEasy();
}
//se comprueba si cambia de modo para que se reinici el tablero
if (selecModo) {
    selecModo.addEventListener('change', (e) => {
        juego.modoActual = e.target.value;
        actualizarInterfazJugador();
        reiniciarJuego();
    });
}
btnX.addEventListener('click', () => seleccionarFichaHumano('X'));
btnO.addEventListener('click', () => seleccionarFichaHumano('O'));

actualizarInterfazJugador();
actualizarTurno();
