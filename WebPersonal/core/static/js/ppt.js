let ganada = 0;
let perdida = 0;
let empate = 0;
const opciones = ["piedra", "papel", "tijera"];
const emoji = {piedra:"✊", papel:"✋", tijera:"✌️"};
const btnPiedra = document.querySelector(".btn-piedra");
const btnPapel = document.querySelector(".btn-papel");
const btnTijera = document.querySelector(".btn-tijera");
const btnReinicio = document.querySelector(".reinicio");
const Ganada = document.getElementById("ganada");
const Empate = document.getElementById("empate");
const Perdida = document.getElementById("perdida");
const emojiArena = document.querySelectorAll(".pelea-emojin");
const resultadoArena = document.querySelectorAll(".pelea-resultado");

btnPiedra.addEventListener("click", () => jugar("piedra"));
btnPapel.addEventListener("click", () => jugar("papel"));
btnTijera.addEventListener("click", () => jugar("tijera"));
btnReinicio.addEventListener("click", reiniciar);

function jugar(jugador){
	const numero = Math.floor(Math.random()*3);
	const ia = opciones[numero];
	emojiArena[0].textContent = emoji[jugador];
	emojiArena[1].textContent = emoji[ia];
	let resultadoJugador;
	let resultadoIA;
	if(jugador === ia){
		resultadoJugador = "Empate";
		resultadoIA= "Empate";
		empate++;
	}else if(jugador === "piedra" && ia === "tijera" ||
			 jugador === "papel" && ia === "piedra" ||
			 jugador === "tijera" && ia === "papel"){
		resultadoJugador = "Ganaste";
		resultadoIA= "Perdió";
		ganada++;
	}else{
		resultadoJugador = "Perdiste";
		resultadoIA= "Ganó";
		perdida++;
	}
	resultadoArena[0].textContent = resultadoJugador;
	resultadoArena[1].textContent = resultadoIA;
	Ganada.textContent = ganada;
	Empate.textContent = empate;
	Perdida.textContent = perdida;
}
function reiniciar(){
	ganada = 0;
	empate = 0;
	perdida = 0;
	resultadoArena[0].textContent = "-----";
	resultadoArena[1].textContent = "-----";
	Ganada.textContent = 0;
	Empate.textContent = 0;
	Perdida.textContent = 0;
	emojiArena[0].textContent = "❓";
	emojiArena[1].textContent = "❓";
}
