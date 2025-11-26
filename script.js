// ============================================
// GLOBAL STATE
// ============================================
let jugadores = [];
let palabraReal = "";
let palabraImpostor = "";
let pista = "";
let jugadorActual = 0;
let categoriaSeleccionada = "";
let numJugadoresTotal = 0;
let numImpostoresTotal = 0;

// Category icons mapping
const CATEGORY_ICONS = {
    "Comida": "🍕",
    "Lugares": "🏖️",
    "Películas": "🎬",
    "Animales": "🦁",
    "Profesiones": "👨‍⚕️"
};

// ============================================
// SCREEN MANAGER
// ============================================
function cambiarPantalla(id) {
    // Hide all screens
    const screens = document.querySelectorAll('.screen');
    screens.forEach(screen => screen.classList.remove('active'));

    // Show selected screen
    const selectedScreen = document.getElementById(id);
    if (selectedScreen) {
        selectedScreen.classList.add('active');
    }
}

// ============================================
// CATEGORY SELECTION
// ============================================
function inicializarCategorias() {
    const categoriaGrid = document.getElementById('categoriaGrid');
    const categoriaInput = document.getElementById('categoria');

    // Clear grid
    categoriaGrid.innerHTML = '';

    // Create category cards
    DATASET.categorias.forEach(cat => {
        const card = document.createElement('div');
        card.className = 'category-card';
        card.dataset.category = cat.nombre;

        const icon = document.createElement('div');
        icon.className = 'category-icon';
        icon.textContent = CATEGORY_ICONS[cat.nombre] || '📁';

        const name = document.createElement('div');
        name.className = 'category-name';
        name.textContent = cat.nombre;

        card.appendChild(icon);
        card.appendChild(name);

        // Click handler
        card.addEventListener('click', () => {
            // Remove selected class from all cards
            document.querySelectorAll('.category-card').forEach(c => {
                c.classList.remove('selected');
            });

            // Add selected class to clicked card
            card.classList.add('selected');

            // Update hidden input
            categoriaInput.value = cat.nombre;
            categoriaSeleccionada = cat.nombre;
        });

        categoriaGrid.appendChild(card);
    });

    // Select first category by default
    if (DATASET.categorias.length > 0) {
        const firstCard = categoriaGrid.querySelector('.category-card');
        if (firstCard) {
            firstCard.click();
        }
    }
}

// ============================================
// INITIALIZATION
// ============================================
function inicializarApp() {
    // Initialize category cards
    inicializarCategorias();

    // Bind event listeners
    document.getElementById('btnComenzar').addEventListener('click', iniciarJuego);
    document.getElementById('btnEstoyListo').addEventListener('click', mostrarPalabra);
    document.getElementById('btnListo').addEventListener('click', siguienteJugador);
    document.getElementById('btnRevelar').addEventListener('click', revelarResultados);
    document.getElementById('btnNuevoJuego').addEventListener('click', nuevoJuego);

    // Slide to reveal listener
    const slideOverlay = document.getElementById('slideOverlay');
    slideOverlay.addEventListener('click', revelarRol);
}

// ============================================
// GAME LOGIC
// ============================================
function iniciarJuego() {
    // Get configuration values
    numJugadoresTotal = parseInt(document.getElementById('numJugadores').value);
    numImpostoresTotal = parseInt(document.getElementById('numImpostores').value);
    categoriaSeleccionada = document.getElementById('categoria').value;

    // Validation
    if (numJugadoresTotal < 3 || numJugadoresTotal > 20) {
        alert('El número de jugadores debe estar entre 3 y 20');
        return;
    }

    if (numImpostoresTotal < 1 || numImpostoresTotal > 3) {
        alert('El número de impostores debe estar entre 1 y 3');
        return;
    }

    if (numImpostoresTotal >= numJugadoresTotal) {
        alert('El número de impostores debe ser menor al número de jugadores');
        return;
    }

    if (!categoriaSeleccionada) {
        alert('Por favor selecciona una categoría');
        return;
    }

    // Get random word set from selected category
    const categoria = DATASET.categorias.find(cat => cat.nombre === categoriaSeleccionada);
    if (!categoria || categoria.sets.length === 0) {
        alert('No hay palabras disponibles para esta categoría');
        return;
    }

    const randomSet = categoria.sets[Math.floor(Math.random() * categoria.sets.length)];
    palabraReal = randomSet.palabraReal;
    palabraImpostor = randomSet.palabraImpostor;
    pista = randomSet.pista;

    // Create players array
    jugadores = [];
    for (let i = 1; i <= numJugadoresTotal; i++) {
        jugadores.push({
            numero: i,
            esImpostor: false,
            palabra: palabraReal
        });
    }

    // Randomly assign impostors
    const impostorIndices = [];
    while (impostorIndices.length < numImpostoresTotal) {
        const randomIndex = Math.floor(Math.random() * numJugadoresTotal);
        if (!impostorIndices.includes(randomIndex)) {
            impostorIndices.push(randomIndex);
            jugadores[randomIndex].esImpostor = true;
            jugadores[randomIndex].palabra = palabraImpostor;
        }
    }

    // Reset current player
    jugadorActual = 0;

    // Show privacy screen for first player
    mostrarPantallaPrivacidad();
}

function mostrarPantallaPrivacidad() {
    const jugador = jugadores[jugadorActual];

    // Update privacy screen
    document.getElementById('numJugadorSiguiente').textContent = jugador.numero;

    // Change to privacy screen
    cambiarPantalla('privacidad');
}

function mostrarPalabra() {
    const jugador = jugadores[jugadorActual];

    // Update player number
    document.getElementById('numJugadorActual').textContent = jugador.numero;

    // Reset slide overlay
    const slideOverlay = document.getElementById('slideOverlay');
    slideOverlay.classList.remove('revealed');

    // Hide impostor header
    const impostorHeader = document.getElementById('impostorHeader');
    impostorHeader.classList.remove('visible');

    // Remove impostor class from word card
    const wordCard = document.getElementById('wordCard');
    wordCard.classList.remove('impostor');

    // Update word and hint (but keep them hidden behind overlay)
    document.getElementById('palabraMostrada').textContent = jugador.palabra;

    const pistaElement = document.getElementById('pistaMostrada');
    if (jugador.esImpostor) {
        pistaElement.textContent = `(Pista: ${pista})`;
        pistaElement.classList.add('visible');
    } else {
        pistaElement.textContent = '';
        pistaElement.classList.remove('visible');
    }

    // Disable "Listo" button until role is revealed
    document.getElementById('btnListo').disabled = true;

    // Change to word reveal screen
    cambiarPantalla('palabra');
}

function revelarRol() {
    const jugador = jugadores[jugadorActual];
    const slideOverlay = document.getElementById('slideOverlay');
    const impostorHeader = document.getElementById('impostorHeader');
    const wordCard = document.getElementById('wordCard');

    // Animate slide away
    slideOverlay.classList.add('revealed');

    // Show impostor header if impostor
    if (jugador.esImpostor) {
        setTimeout(() => {
            impostorHeader.classList.add('visible');
            wordCard.classList.add('impostor');
        }, 300);
    }

    // Enable "Listo" button
    document.getElementById('btnListo').disabled = false;
}

function siguienteJugador() {
    jugadorActual++;

    if (jugadorActual < jugadores.length) {
        // Show privacy screen for next player
        mostrarPantallaPrivacidad();
    } else {
        // All players have seen their words, show game summary
        mostrarResumen();
    }
}

function mostrarResumen() {
    // Update summary information
    document.getElementById('totalJugadores').textContent = numJugadoresTotal;
    document.getElementById('totalImpostores').textContent = numImpostoresTotal;
    document.getElementById('categoriaJuego').textContent = categoriaSeleccionada;

    // Randomly select starter player
    const starterPlayer = Math.floor(Math.random() * numJugadoresTotal) + 1;
    document.getElementById('jugadorInicio').textContent = `Jugador ${starterPlayer}`;

    // Change to game summary screen
    cambiarPantalla('juego');
}

function revelarResultados() {
    // Display words
    document.getElementById('palabraRealFinal').textContent = palabraReal;
    document.getElementById('palabraImpostorFinal').textContent = palabraImpostor;

    // Display player list with roles
    const listaJugadores = document.getElementById('listaJugadores');
    listaJugadores.innerHTML = '';

    jugadores.forEach(jugador => {
        const playerItem = document.createElement('div');
        playerItem.className = `player-item ${jugador.esImpostor ? 'impostor' : 'civil'}`;

        playerItem.innerHTML = `
            <span class="player-name">Jugador ${jugador.numero}</span>
            <span class="player-role">${jugador.esImpostor ? 'Impostor' : 'Civil'}</span>
        `;

        listaJugadores.appendChild(playerItem);
    });

    // Change to final reveal screen
    cambiarPantalla('final');
}

function nuevoJuego() {
    // Reset game state
    jugadores = [];
    palabraReal = "";
    palabraImpostor = "";
    pista = "";
    jugadorActual = 0;

    // Re-initialize categories
    inicializarCategorias();

    // Return to home screen
    cambiarPantalla('inicio');
}

// ============================================
// START APP
// ============================================
document.addEventListener('DOMContentLoaded', inicializarApp);
