// --- MÓDULO RANA (VERSIÓN MUDANZA GITHUB) ---

let F = {
    curr: 0, target: 0, start: 0, toAdd: 0, jumps: []
};

function initRana() {
    F.start = G.n1;
    F.toAdd = G.n2;
    F.target = G.n1 + G.n2;
    F.curr = F.start;
    F.jumps = [];

    const v1 = document.getElementById('view-1');
    v1.innerHTML = `
        <div style="display:flex; flex-direction:column; background:#fff; min-height:450px; border-radius:15px; overflow:hidden; box-shadow: 0 4px 10px rgba(0,0,0,0.05);">
            <div style="display:flex; justify-content:space-around; padding:12px; background:#f8f9fa; border-bottom:1px solid #eee;">
                <div style="text-align:center;">
                    <div style="font-size:0.7rem; color:#888; text-transform:uppercase;">Llegué a</div>
                    <div id="disp-curr" style="font-size:1.8rem; font-weight:bold; color:var(--s);">0</div>
                </div>
                <div style="text-align:center;">
                    <div style="font-size:0.7rem; color:#888; text-transform:uppercase;">Faltan</div>
                    <div id="disp-remain" style="font-size:1.8rem; font-weight:bold; color:var(--d);">0</div>
                </div>
            </div>
            <div id="frog-hint" style="text-align:center; color:#d35400; font-weight:bold; min-height:22px; font-size:0.9rem; padding:8px;"></div>
            <div id="frog-container" style="flex:1; position:relative; width:98%; margin:0 auto; display:flex; align-items:center; overflow-x:auto; padding:20px 0;">
                <svg id="frog-svg" width="100%" height="270" style="min-width:350px; overflow:visible;">
                    <line x1="10" y1="120" x2="98%" y2="120" stroke="#444" stroke-width="3" stroke-linecap="round" />
                </svg>
                <div id="start-label" style="position:absolute; left:10px; top:140px; font-weight:bold; color:#777; font-size:0.8rem;">${F.start}</div>
            </div>
            <div id="frog-controls-area" style="background:#f1f1f1; padding:15px; border-radius:20px 20px 0 0;">
                <div id="ctrl-fixed" style="display:none; justify-content:center; gap:10px;">
                <button onclick="doJumpFixed(100)" class="btn-jump-fixed" style="background:#fd0 !important; color:#000 !important; border:3px solid #cc0 !important;">+100</button>
<button onclick="doJumpFixed(10)"  class="btn-jump-fixed" style="background:#f90 !important; color:#fff !important; border:3px solid #d80 !important;">+10</button>
<button onclick="doJumpFixed(1)"   class="btn-jump-fixed" style="background:#ffffff !important; color:#333 !important; border:3px solid #bbb !important;">+1</button>
                </div>
                <div id="ctrl-manual" style="display:none; flex-direction:column; gap:10px;">
                    <div style="display:flex; justify-content:center; margin-bottom:5px;">
                        <input type="number" id="jump-input" readonly placeholder="Salto..." 
                               style="font-size:1.4rem; width:120px; text-align:center; border:2px solid var(--s); border-radius:10px; height:45px; background:white;">
                    </div>
                    <div class="frog-keyboard">
    ${[1,2,3,4,5,6,7,8,9,0].map(n => 
        `<button onclick="typeNum(${n})" class="btn-key" style="background:#ffffff !important; color:#333 !important; border:2px solid #ccc !important;">${n}</button>`
    ).join('')}
    <button onclick="clearInput()" class="btn-key" style="background:#ffcccc !important; color:#a00 !important; border:2px solid #e57373 !important;">C</button>
    <button onclick="doJumpManual()" class="btn-key" style="background:#2ecc71 !important; color:white !important; flex:2; border:2px solid #27ae60 !important; font-size:1.5rem !important;">🐸</button>
</div>
                </div>
            </div>
        </div>
        <style>
            .btn-jump-fixed { flex:1; max-width:100px; height:60px; font-size:1.3rem; font-weight:bold; border:3px solid; border-radius:12px; color:#333; box-shadow: 0 3px 0 rgba(0,0,0,0.1); cursor:pointer;}
            .frog-keyboard { display:flex; gap:5px; justify-content:center; flex-wrap:wrap; }
            .btn-key { flex:1; min-width:40px; height:45px; font-size:1.1rem; font-weight:bold; background:white; border:1px solid #ccc; border-radius:8px; box-shadow:0 2px 0 #bbb; cursor:pointer;}
            .btn-key:active, .btn-jump-fixed:active { transform: translateY(2px); box-shadow:none; }
        </style>
    `;

    let isMan = document.getElementById('chkManual').checked;
    document.getElementById('ctrl-fixed').style.display = isMan ? 'none' : 'flex';
    document.getElementById('ctrl-manual').style.display = isMan ? 'flex' : 'none';
    
    if(isMan) clearInput();
    renderFrog();
}

function renderFrog() {
    const svg = document.getElementById('frog-svg');
    if(!svg) return;
    while (svg.childNodes.length > 2) svg.removeChild(svg.lastChild);
    
    let width = svg.clientWidth || 350;
    let scale = (width - 40) / (F.toAdd || 1); 
    if (scale > 50) scale = 50;

    let xPos = 20; 
    let currentNum = F.start;
    const BASE_Y = 120; 

    F.jumps.forEach((jump, index) => {
        let jumpWidth = jump * scale;
        let h = Math.min(jumpWidth * 0.5, 60); 

        let path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        let d = `M ${xPos} ${BASE_Y} Q ${xPos + jumpWidth/2} ${BASE_Y - h*2} ${xPos + jumpWidth} ${BASE_Y}`;
        path.setAttribute("d", d);
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", "var(--s)");
        path.setAttribute("stroke-width", "3");
        svg.appendChild(path);

        let txtJump = document.createElementNS("http://www.w3.org/2000/svg", "text");
        txtJump.setAttribute("x", xPos + jumpWidth/2);
        txtJump.setAttribute("y", BASE_Y - h - 5);
        txtJump.setAttribute("text-anchor", "middle");
        txtJump.setAttribute("fill", "var(--s)");
        txtJump.setAttribute("font-weight", "bold");
        txtJump.setAttribute("font-size", "0.8rem");
        txtJump.textContent = `+${jump}`;
        svg.appendChild(txtJump);

        xPos += jumpWidth;
        currentNum += jump;

        // Escalera de 3 niveles para que los numeros no se solapen
        const STEP = 18;
        const numY = BASE_Y + 30 + (index % 3) * STEP;
        let txtNum = document.createElementNS("http://www.w3.org/2000/svg", "text");
        txtNum.setAttribute("x", xPos);
        txtNum.setAttribute("y", numY);
        txtNum.setAttribute("text-anchor", "middle");
        txtNum.setAttribute("fill", "#444");
        txtNum.setAttribute("font-size", "0.75rem");
        txtNum.setAttribute("font-weight", "bold");
        txtNum.textContent = currentNum;
        svg.appendChild(txtNum);
    });

    let frog = document.createElementNS("http://www.w3.org/2000/svg", "text");
    frog.setAttribute("x", xPos);
    frog.setAttribute("y", BASE_Y - 5);
    frog.setAttribute("text-anchor", "middle");
    frog.setAttribute("font-size", "22px");
    frog.textContent = "🐸";
    svg.appendChild(frog);

    updateDisplays();

    if (currentNum >= F.target) {
        msgFrog("¡OBJETIVO ALCANZADO! 🎉");
        setTimeout(() => saveWin(), 600);
    }
}

function updateDisplays() {
    document.getElementById('disp-curr').innerText = F.curr;
    document.getElementById('disp-remain').innerText = F.target - F.curr;
}

function doJumpFixed(val) {
    let remaining = F.target - F.curr;
    if (val > remaining) return msgFrog(`⛔ Te pasas. Faltan ${remaining}`);

    // En modo Reto validar que el salto corresponde al paso esperado
    if (document.getElementById('chkManual').checked) {
        const expected = getRetoExpectedJump();
        if (expected !== null && val !== expected) {
            return msgFrog(`⛔ En el Reto debes saltar ${expected}. ¡Piensa en el paso!`);
        }
    }

    msgFrog("");
    F.jumps.push(val);
    F.curr += val;
    renderFrog();
}

function typeNum(n) {
    let inp = document.getElementById('jump-input');
    if (inp.value.length < 3) inp.value += n;
}

function clearInput() { 
    const inp = document.getElementById('jump-input');
    if(inp) inp.value = ''; 
}

function doJumpManual() {
    let inp = document.getElementById('jump-input');
    let val = parseInt(inp.value);
    if(!val) return;
    if (val > (F.target - F.curr)) {
        msgFrog(`⛔ Te pasas! Faltan ${F.target - F.curr}`);
        return;
    }

    // En modo Reto validar que el salto corresponde al paso esperado
    if (document.getElementById('chkManual').checked) {
        const expected = getRetoExpectedJump();
        if (expected !== null && val !== expected) {
            msgFrog(`⛔ Debes saltar ${expected}. ¡Piensa en el paso!`);
            return;
        }
    }

    F.jumps.push(val);
    F.curr += val;
    clearInput();
    renderFrog();
}

function msgFrog(txt) { 
    const h = document.getElementById('frog-hint');
    if(h) h.innerText = txt; 
}

/**
 * Calcula el salto OBLIGATORIO en modo Reto segun la secuencia pedagogica ABN:
 *   Paso 1: si curr no es decena/centena exacta → saltar hasta la siguiente decena (o centena si n2>=100)
 *   Paso 2: saltar hasta la decena/centena mas proxima al objetivo
 *   Paso 3: saltar las unidades restantes hasta el objetivo
 * Devuelve el valor del salto esperado, o null si ya se ha llegado.
 */
function getRetoExpectedJump() {
    const curr = F.curr;
    const target = F.target;
    const n2 = F.toAdd;

    if (curr >= target) return null;

    // Determinar si trabajamos con centenas o decenas segun n2
    const useCentenas = n2 >= 100;
    const base = useCentenas ? 100 : 10;

    // Paso 1: ¿curr es multiplo exacto de base?
    const resto = curr % base;
    if (resto !== 0) {
        // Saltar hasta el siguiente multiplo de base
        const salto1 = base - resto;
        // Solo si ese salto no nos lleva mas alla del objetivo
        if (curr + salto1 <= target) return salto1;
        // Si nos pasaria, vamos directo al objetivo (unidades finales)
        return target - curr;
    }

    // Paso 2: curr ya es multiplo de base. Saltar a la decena/centena mas proxima al objetivo.
    // Eso es: ir hasta (target redondeado hacia abajo al multiplo de base mas cercano)
    const targetRedondeado = Math.floor(target / base) * base;
    if (curr < targetRedondeado) {
        return targetRedondeado - curr;
    }

    // Paso 3: unidades restantes
    const resto3 = target - curr;
    if (resto3 > 0) return resto3;

    return null;
}
function ayudaRana() {
    const faltan = F.target - F.curr;
    if (faltan <= 0) return "¡La rana ha llegado a su destino! ¡Buen trabajo!";

    // En modo Reto: indicar exactamente qué salto toca
    if (document.getElementById('chkManual').checked) {
        const expected = getRetoExpectedJump();
        if (expected === null) return "¡La rana ha llegado! ¡Buen trabajo!";

        const useCentenas = F.toAdd >= 100;
        const base = useCentenas ? 100 : 10;
        const resto = F.curr % base;

        if (resto !== 0) {
            return `Paso 1: salta ${expected} para llegar al ${F.curr + expected}, que es una ${useCentenas ? 'centena' : 'decena'} exacta.`;
        }
        const targetRedondeado = Math.floor(F.target / base) * base;
        if (F.curr < targetRedondeado) {
            return `Paso 2: da un gran salto de ${expected} hasta el ${F.curr + expected}.`;
        }
        return `Paso 3: solo faltan ${expected} unidades para llegar al ${F.target}. ¡Casi!`;
    }

    // Modo normal: pistas generales
    const unidadesActuales = F.curr % 10;
    const amigoDiez = 10 - unidadesActuales;
    if (unidadesActuales !== 0 && faltan >= amigoDiez) {
        return `¿Y si saltas ${amigoDiez} para llegar a un número redondo? ¡Será más fácil!`;
    }
    if (faltan >= 100) return "¡Aún queda mucho camino! Prueba a dar un gran salto de 100.";
    if (faltan >= 10)  return "Puedes avanzar rápido dando saltos de 10 en 10.";
    return `Ya casi estás. Solo te faltan ${faltan} saltitos pequeños.`;
}