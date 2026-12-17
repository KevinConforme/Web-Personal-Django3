//se inicializa las variables a usar
const juego = {
	tableroDatos: [],
	Numeromina: 10,
	totalFila: 8,
	totalColumna: 8,
	celdasReveladas: 0,
	juegoTerminado: false,
	juegoIniciado: false,
	time: 0,
	estadistica: {
		8:{ganada: 0, perdida: 0, ultimoTiempo: "--:--"},
		16:{ganada: 0, perdida: 0, ultimoTiempo: "--:--"},
		24:{ganada: 0, perdida: 0, ultimoTiempo: "--:--"}},
	intervaloTime: null,
	Mina: '💣',
	Bandera:  '🚩',
}
const tablero = document.getElementById("tablero");
const marcadorBandera = document.getElementById("contador-banderas");
const btnReiniciar = document.getElementById("reiniciar");
const tiempo = document.getElementById("time");
const tiempoActual = document.getElementById("time-actual");
const mejorTime = document.getElementById("mejor-time");
const Mganada = document.getElementById("ganadas");
const Mperdida = document.getElementById("perdidas");
const Eganada = document.getElementById("estadistica-ganadas");
const Eperdida = document.getElementById("estadistica-perdidas");
const modo = document.getElementById("modo");
//evaluamos el modo escoger para crear el tablero respectivo
modo.addEventListener('change', () =>{
 switch(Number(modo.value)){
  case 8:
   juego.Numeromina = 10;
   crearTablero(8, 8);
   actualizarEstadisticas();
   break;
  case 16:
   juego.Numeromina = 40;
   crearTablero(16, 16);
   actualizarEstadisticas();
   break;
  case 24:
   juego.Numeromina = 65;
   crearTablero(16, 24);
   actualizarEstadisticas();
   break;
 }
});

function crearTablero(f, c){
 juego.juegoIniciado = false;
 juego.juegoTerminado = false;
 tablero.classList.remove("bloqueado");
 reiniciarTime();
 modo.disabled = false;
 juego.conBandera = juego.Numeromina;
 juego.totalFila = f;
 juego.totalColumna = c;
 juego.celdasReveladas = 0;
 tablero.innerHTML = '';
 juego.tableroDatos = [];
 tablero.style.gridTemplateColumns = `repeat(${c}, 36px)`;
  //recorremos un arreglo con los parametros ingresado
  for(let fila=0; fila<f; fila++){
   //guardamos cuantas filas creamos
   juego.tableroDatos [fila] = [];
   for(let columna=0; columna<c; columna++){
    //guardamos cuantas filsa y columnas creamos
    juego.tableroDatos [fila][columna] = 0;
    //creamos los div necesario para el tablero 
    const celda = document.createElement("div");
    celda.className = "celda";
    celda.dataset.r = fila;
    celda.dataset.c = columna; 
    //le agregamos eventos a cada celda
    celda.addEventListener("click", descubrirCelda);
    celda.addEventListener("contextmenu", bandera);
    tablero.appendChild(celda); 
  }
 }
//llamos las funciones a usar
colocarMinas(f, c);
actualizaBandera();
calcularNumero(f, c);
mejorTiempo();
}

function colocarMinas(f, c){
 let colocadas = 0;
 juego.conBandera = juego.Numeromina;
 //colocamos las minas de forma aleatoria
 while(colocadas < juego.Numeromina){
  const fila = Math.floor(Math.random() * f);
  const columna = Math.floor(Math.random() * c);
  if(juego.tableroDatos[fila][columna] !== juego.Mina){
   juego.tableroDatos[fila][columna] = juego.Mina;
   colocadas++;
  }
 }
}

function calcularNumero(f, c){
 //recorremos el array para saber donde estas las minas
 for(let fila=0; fila<f; fila++){
  for(let columna=0; columna<c; columna++){
   if(juego.tableroDatos[fila][columna] === juego.Mina)
    continue;
   let contador = 0;
   //recorremos el array de las 8 celdas vecinas 
   for(let filas=-1; filas<=1; filas++){
    for(let columnas=-1; columnas<=1; columnas++){
     if(filas === 0 && columnas === 0)continue;
     const mf = fila+filas, mc = columna+columnas;
     //contamos cuantas minas tenemos en las 8 posiciones vecinas
     if(mf>=0 && mf<f && mc>=0 && mc<c && juego.tableroDatos[mf][mc] === juego.Mina) {contador++;}
    }
   }
   //colocamos los numero correspondinte en el array 
   juego.tableroDatos[fila][columna] = contador;
  }
 }
}

function mostrar(f, c){
 //verifica las celdas que ya han sido mostrada
 const el = obtenerCeldas(f, c);
 if(!el || el.classList.contains("revelada"))return;
 //evitar abrir casillas con bamdera '🚩'
 if(el.textContent === juego.Bandera)return;
 juego.celdasReveladas++;
 el.classList.add("revelada");
 //asignamos la posicion a valor y agregamos la clase revelada 
 const valor = juego.tableroDatos[f][c];
 //comparamos para saber si es mina o 0 para cambiar el 0 por espacio vacio
 if(valor === juego.Mina){
  juego.juegoTerminado = true;
  juego.juegoIniciado = false;
  revelarMinas();
  requestAnimationFrame(() => { setTimeout(()=>{alert("💥 !Perdiste¡ pisaste una mina 💀");},250);});
  terminarpartida();
  juego.estadistica[modo.value].perdida++;
  actualizarEstadisticas();
  return;
    }
  //mostramos numeros y cambiamos los 0 por espacios vacios
        el.textContent = valor === 0 ? "" : valor;
        el.classList.add(`number-${valor}`);
}
function descubrirCelda(e){
 if(juego.juegoTerminado)return;
 const celda = e.target.closest(".celda"); 
 if(!celda)return;
 const fila = Number(celda.dataset.r);
 const columna = Number(celda.dataset.c);
 if(!juego.juegoIniciado){
	if(juego.tableroDatos[fila][columna] === juego.Mina){
		clickSeguro(fila, columna);
		limpiarNumeros();
		calcularNumero(juego.totalFila, juego.totalColumna);
	}
  juego.juegoIniciado = true;
  iniciarTime();
  modo.disabled = true;
 }
 let valor = juego.tableroDatos[fila][columna];
 //llamamos la funcion mostrar 
 mostrar(fila, columna);
 if(juego.juegoTerminado)return;
 //comparamos para descubrir las celdas vacias
 if(valor === 0){
  descubrirVacias(fila, columna);
 }
 if(!juego.juegoTerminado && verificarWin()){
  juego.juegoTerminado = true;
  juego.juegoIniciado = false;
  requestAnimationFrame(() => {(setTimeout(()=>{alert("🏆 !Ganaste¡ Superaste este Nivel 🏅");},250));});
  terminarpartida();
  juego.estadistica[modo.value].ganada++;
  guardarTiempo(juego.time);
  juego.estadistica[modo.value].ultimoTiempo = formatoTime(juego.time);
  actualizarEstadisticas();
  tablero.classList.add("bloqueado");
 }
}

function terminarpartida(){
	clearInterval(juego.intervaloTime);
	juego.intervaloTime = null;
	modo.disabled = false;	
}
function descubrirVacias(f, c){
 //comparamos los 8 vecinos
 for(let filas=-1; filas<=1; filas++){
  for(let columnas=-1; columnas<=1; columnas++){
   //comparamos la posicion y la saltamos con continue
   if(filas === 0 && columnas === 0) continue;
    const mf = f+filas, mc = c+columnas;
    //verificamos limites del tablero
       if(mf<0 || mf>=juego.totalFila || mc<0 || mc>=juego.totalColumna)continue;
    const laVecina = obtenerCeldas(mf,mc);
    const valorVecina = juego.tableroDatos[mf][mc];
    //verificamos si es mina o revelada y la saltamos
    if(!laVecina || laVecina.classList.contains("revelada") || valorVecina === juego.Mina)continue;
    //revelamos la vecina
    mostrar(mf, mc);
    //si la vecina vale 0 se sigue revelando
    if(valorVecina === 0){
     descubrirVacias(mf, mc);
    }
  }
 }
}

function obtenerCeldas(fila, columna){
	return tablero.querySelector(`[data-r="${fila}"][data-c="${columna}"]`);
}

function revelarMinas(){
 for(let fila=0; fila<juego.totalFila; fila++){
  for(let columna=0; columna<juego.totalColumna; columna++){
   if(juego.tableroDatos[fila][columna] === juego.Mina){
    //buscamos las demas minas en el tablero
    const celda = obtenerCeldas(fila, columna);
    celda.classList.add("mina");
    celda.textContent = juego.Mina;
   }
  }
 }
juego.juegoTerminado = true;
tablero.classList.add("bloqueado");
}

function verificarWin(){
 return juego.celdasReveladas === (juego.totalFila*juego.totalColumna)-juego.Numeromina;
}

function bandera(e){
 e.preventDefault();
 if(juego.juegoTerminado)return;
 if(!juego.juegoIniciado){
  juego.juegoIniciado = true;
  iniciarTime();
  modo.disabled = true;
 }
 const celda = e.target.closest(".celda") || e.target;
 if(!celda || celda.classList.contains("revelada"))return;
 if(celda.textContent === juego.Bandera ){
  celda.textContent = '';
  juego.conBandera++;
  actualizaBandera();
  return;
 }
 if(juego.conBandera > 0){
  celda.textContent = juego.Bandera;
  juego.conBandera--;
  actualizaBandera();
 }
}

function actualizaBandera(){
 if(marcadorBandera){
  marcadorBandera.textContent = juego.conBandera;
 }

}

function iniciarTime(){
 if(juego.intervaloTime)return;
 juego.intervaloTime = setInterval(() => {
  juego.time++;
  if(tiempo) tiempo.textContent = formatoTime(juego.time);
 }, 1000);
}

function formatoTime(seg){
 const minuto = String(Math.floor(seg/60)).padStart(2, "0");
 const s = String(seg % 60).padStart(2, "0");
 return `${minuto}:${s}`;
}

function reiniciarTime(){
 terminarpartida();
 juego.time = 0;
 if(tiempo) tiempo.textContent = "00:00";
}

function tiempoModo(){
 return `buscaminas_mejor_tiempo_${modo.value}`;
}

function mejorTiempo(){
 if(!mejorTime) return;
 const record = localStorage.getItem(tiempoModo());
 mejorTime.textContent= record ? formatoTime(Number(record)) : "--:--";
}

function guardarTiempo(mejorSegundos){
 const clave = tiempoModo();
 const recordTime = localStorage.getItem(clave);
 if(!recordTime || mejorSegundos < Number(recordTime)){
  localStorage.setItem(clave, String(mejorSegundos));
  mejorTiempo();
 }
}

function actualizarEstadisticas(){
	Mganada.textContent = juego.estadistica[modo.value].ganada;
	Mperdida.textContent = juego.estadistica[modo.value].perdida;
	tiempoActual.textContent = juego.estadistica[modo.value].ultimoTiempo;
	Eganada.classList.remove("positivo","negativo");
	Eperdida.classList.remove("positivo","negativo");
	const ganadas = juego.estadistica[modo.value].ganada;
	const perdidas = juego.estadistica[modo.value].perdida;
	if(ganadas > perdidas ){
		Eganada.classList.add("positivo");
	}else if(perdidas > ganadas){
		Eperdida.classList.add("negativo");
	}
}

function clickSeguro(filaMina, columnaMina){
	juego.tableroDatos[filaMina][columnaMina] = 0;
	let colocada = false;
	
	while(!colocada){
		const f = Math.floor(Math.random() * juego.totalFila);
		const c = Math.floor(Math.random() * juego.totalColumna);
		if(juego.tableroDatos[f][c] !== juego.Mina){
			juego.tableroDatos[f][c] = juego.Mina;
			colocada = true;
		}
	}
}

function limpiarNumeros(){
	for(let fila=0; fila < juego.totalFila; fila++){
		for(let columna=0; columna < juego.totalColumna; columna++){
			if(juego.tableroDatos[fila][columna] !== juego.Mina){
				juego.tableroDatos[fila][columna] = 0;
			}
		}
	}
}
crearTablero(8, 8);
actualizarEstadisticas();
//boton para reiniciar el tablero dependiendo del tipo de dificultad
btnReiniciar.addEventListener("click", () => crearTablero(juego.totalFila, juego.totalColumna));

/* GLOSARIO
filas y columnas / es para el desplasamiento 
fila y columna / es para crear el array 
f y c / son los valores para creacion del tablero
mf y mc / son para marcar la pisicion de las filas y columnas
*/
