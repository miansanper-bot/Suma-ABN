let G = { n1: 0, n2: 0, tab: 0 };

window.onload = () => {
    randomize();
};

function setTab(n) {
    G.tab = n;
    document.querySelectorAll('.tab').forEach((t, i) => t.classList.toggle('active', i === n));
    document.querySelectorAll('.view').forEach((v, i) => v.classList.toggle('active', i === n));
    
    // Lanzar el inicio del módulo correspondiente
    if (n === 0) initRegletas();
    if (n === 1) initRana();
    if (n === 2) initRejilla();
    if (n === 3) initSumaDesc(); // <--- AÑADE ESTA LÍNEA
}

function randomize() {
    let l = parseInt(document.getElementById('level').value);
    let max = l == 0 ? 10 : l == 1 ? 20 : l == 2 ? 99 : 999;
    document.getElementById('inp-n1').value = Math.floor(Math.random() * (max / 2)) + 1;
    document.getElementById('inp-n2').value = Math.floor(Math.random() * (max / 2)) + 1;
    initGame();
}

function initGame() {
    G.n1 = parseInt(document.getElementById('inp-n1').value) || 0;
    G.n2 = parseInt(document.getElementById('inp-n2').value) || 0;
    setTab(G.tab);
}

function msg(txt) {
    let b = document.getElementById('prof-msg');
    if (!txt) { b.style.display = 'none'; return; }
    b.innerText = txt;
    b.style.display = 'block';
    setTimeout(() => b.style.display = 'none', 3000);
}

function saveWin() {
    msg("¡FANTÁSTICO! 🎉");
    fireConfetti();
}

function fireConfetti() {
    let c = document.getElementById('confetti'), x = c.getContext('2d'), p = [];
    c.width = window.innerWidth; c.height = window.innerHeight;
    for (let i = 0; i < 50; i++) p.push({ x: c.width / 2, y: c.height / 2, vx: (Math.random() - 0.5) * 10, vy: (Math.random() - 0.5) * 10, c: `hsl(${Math.random() * 360},70%,50%)` });
    function draw() {
        x.clearRect(0, 0, c.width, c.height);
        p.forEach(i => { i.x += i.vx; i.y += i.vy; i.vy += 0.2; x.fillStyle = i.c; x.fillRect(i.x, i.y, 5, 5); });
        if (p.some(i => i.y < c.height)) requestAnimationFrame(draw);
    } draw();
}

function askProfesor() {
    let mensaje = "¡Sigue así, vas muy bien!"; // Mensaje por defecto
    
    // Delegamos la ayuda al módulo activo
    if (G.tab === 0 && typeof ayudaRegletas === 'function') mensaje = ayudaRegletas();
    if (G.tab === 1 && typeof ayudaRana === 'function') mensaje = ayudaRana();
    if (G.tab === 2 && typeof ayudaRejilla === 'function') mensaje = ayudaRejilla();
    if (G.tab === 3 && typeof ayudaSumaDesc === 'function') mensaje = ayudaSumaDesc();

    msg(mensaje);
}