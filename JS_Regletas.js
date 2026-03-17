/**
 * JS_Regletas.js - VERSIÓN INTEGRAL + MODO RETO
 * Lógica: Unidades flexibles + Decenas/Centenas por conteo de 10.
 * MODO RETO: Cajas vacías, teclado Cuisenaire adaptado, validación óptima en tiempo real.
 */

const RODS_CFG = {
    1000:{c:'#555', w:120}, 
    100: {c:'#fd0', w:100}, 
    10:  {c:'#f90', w:160}, 
    9:{c:'#00f',w:144}, 8:{c:'#842',w:128}, 7:{c:'#000',w:112}, 6:{c:'#060',w:96},
    5:{c:'#ff0',w:80}, 4:{c:'#f9f',w:64}, 3:{c:'#9f9',w:48}, 2:{c:'#f00',w:32}, 1:{c:'#fff',w:16}
};

let R_state = {
    pileA: [], pileB: [], selectedIds: [], nextId: 1,
    retoFaseA: true,   // true = rellenando TENGO, false = rellenando AÑADO
    retoConfA: false,  // TENGO ya confirmada y óptima
    retoConfB: false,       // AÑADO ya confirmada y óptima
    retoSumaIniciada: false // ambas confirmadas, jugando fase suma normal
};

function initRegletas() {
    const isReto = document.getElementById('chkManual').checked;
    R_state.selectedIds = [];
    R_state.nextId = 1;
    R_state.retoFaseA = true;
    R_state.retoConfA = false;
    R_state.retoConfB = false;
    R_state.retoSumaIniciada = false;

    if (isReto) {
        R_state.pileA = [];
        R_state.pileB = [];
    } else {
        R_state.pileA = decomposeInitial(G.n1);
        R_state.pileB = decomposeInitial(G.n2);
    }
    renderRegletas();
}

function decomposeInitial(n) {
    let res = [];
    let num = n;
    while(num >= 1000) { res.push({id: R_state.nextId++, val: 1000}); num -= 1000; }
    while(num >= 100)  { res.push({id: R_state.nextId++, val: 100});  num -= 100; }
    while(num >= 10)   { res.push({id: R_state.nextId++, val: 10});   num -= 10; }
    if(num > 0)        { res.push({id: R_state.nextId++, val: num}); }
    return res;
}

// ─── VALIDACIÓN ÓPTIMA ────────────────────────────────────────────────────────

/**
 * Comprueba si una pila es óptima para un valor dado.
 * Devuelve el primer mensaje de problema encontrado, o null si es óptimo.
 */
function getOptimalProblem(pile, targetVal) {
    const items = pile.map(r => r.val);
    const total = items.reduce((a, b) => a + b, 0);
    if (total !== targetVal) return null;

    // 1. Centenas → Millar
    const cCount = items.filter(v => v === 100).length;
    if (cCount >= 10) {
        return `Tienes ${cCount} centenas. Usa ${Math.floor(cCount/10)} millar${Math.floor(cCount/10)>1?'es':''} en su lugar.`;
    }

    // 2. Decenas → Centena
    const dCount = items.filter(v => v === 10).length;
    if (dCount >= 10) {
        return `Tienes ${dCount} decenas. Usa ${Math.floor(dCount/10)} centena${Math.floor(dCount/10)>1?'s':''} en su lugar.`;
    }

    // 3. Unidades: detectar si se pueden sustituir por una sola regleta mayor
    const units = items.filter(v => v >= 1 && v <= 9);
    if (units.length >= 2) {
        const uSum = units.reduce((a, b) => a + b, 0);
        // Todas las unidades caben en una sola regleta
        if (uSum <= 9) {
            return `Usas ${units.length} regletas (${units.join('+')}=${uSum}). ¡Usa una sola regleta del ${uSum}!`;
        }
        // Algún par se puede combinar en una regleta ≤9
        for (let i = 0; i < units.length; i++) {
            for (let j = i + 1; j < units.length; j++) {
                const s = units[i] + units[j];
                if (s <= 9) {
                    return `La regleta ${units[i]} y la ${units[j]} suman ${s}. ¡Usa una sola regleta del ${s}!`;
                }
            }
        }
    }

    // 4. Unidades que suman ≥10 (deberían haberse convertido)
    const uSum = units.reduce((a, b) => a + b, 0);
    if (uSum >= 10) {
        return `Tus unidades suman ${uSum}. Agrúpalas en una decena${uSum-10>0?` y una regleta del ${uSum-10}`:''}.`;
    }

    return null; // Óptimo ✔
}

/**
 * Determina qué regletas son necesarias para descomponer n de forma óptima.
 */
function neededRods(n) {
    const needed = new Set();
    let num = n;
    if (num >= 1000) { needed.add(1000); num %= 1000; }
    if (num >= 100)  { needed.add(100);  num %= 100; }
    if (num >= 10)   { needed.add(10);   num %= 10; }
    if (num > 0)     { needed.add(num); }
    return needed;
}

// ─── RENDER PRINCIPAL ─────────────────────────────────────────────────────────

function renderRegletas() {
    const container = document.getElementById('view-0');
    if (!container) return;
    const isReto = document.getElementById('chkManual').checked;

    const sA = R_state.pileA.reduce((a, b) => a + b.val, 0);
    const sB = R_state.pileB.reduce((a, b) => a + b.val, 0);
    const faseA = R_state.retoFaseA;
    const confA = R_state.retoConfA;
    const confB = R_state.retoConfB;

    // Mensajes en tiempo real
    let msgA = '', msgB = '', colorA = '#888', colorB = '#888';
    if (isReto) {
        if (confA) {
            msgA = ''; 
        } else if (sA > G.n1) {
            msgA = `⛔ Te has pasado (${sA} > ${G.n1}). Borra alguna regleta.`; colorA = 'var(--d)';
        } else if (sA === G.n1) {
            const prob = getOptimalProblem(R_state.pileA, G.n1);
            if (prob) { msgA = `⚠️ ${prob}`; colorA = 'var(--d)'; }
            else { msgA = '✅ ¡Correcto y óptimo! Pulsa Confirmar.'; colorA = 'var(--s)'; }
        } else if (sA > 0) {
            msgA = `Llevas ${sA}. Faltan ${G.n1 - sA}.`;
        } else {
            msgA = `Coloca regletas que sumen ${G.n1}.`;
        }

        if (!faseA && !confB) {
            if (sB > G.n2) {
                msgB = `⛔ Te has pasado (${sB} > ${G.n2}). Borra alguna regleta.`; colorB = 'var(--d)';
            } else if (sB === G.n2) {
                const prob = getOptimalProblem(R_state.pileB, G.n2);
                if (prob) { msgB = `⚠️ ${prob}`; colorB = 'var(--d)'; }
                else { msgB = '✅ ¡Correcto y óptimo! Pulsa Confirmar.'; colorB = 'var(--s)'; }
            } else if (sB > 0) {
                msgB = `Llevas ${sB}. Faltan ${G.n2 - sB}.`;
            } else {
                msgB = `Coloca regletas que sumen ${G.n2}.`;
            }
        }
    }

    // El botón Confirmar solo aparece si total correcto Y óptimo
    const canConfirmA = isReto && faseA && !confA && sA === G.n1 && !getOptimalProblem(R_state.pileA, G.n1);
    const canConfirmB = isReto && !faseA && !confB && sB === G.n2 && !getOptimalProblem(R_state.pileB, G.n2);

    container.innerHTML = `
        <div style="display:flex; flex-direction:column; gap:15px; padding:10px;">

            <!-- CAJA TENGO -->
            <div style="border:4px solid ${confA ? 'var(--s)' : 'var(--p)'}; border-radius:15px; padding:15px; background:${confA ? '#f0fff4' : '#fdfdfd'}; min-height:${isReto ? '110px' : '220px'}; transition:all 0.3s;">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h3 style="margin:0;">TENGO: <span style="font-size:1.5rem; color:var(--p);">${isReto ? (sA > 0 ? sA : '?') : sA}</span>
                        ${confA ? ' <span style="color:var(--s);">✔</span>' : ''}
                    </h3>
                    <div style="display:flex; gap:8px;">
                        ${!isReto ? `<button onclick="ordenarCaja('pileA')" style="padding:8px 15px; cursor:pointer; font-weight:bold; border-radius:8px; border:1px solid #ccc; background:#eee;">🔃 ORDENAR</button>` : ''}
                        ${isReto && faseA && !confA && sA > 0 ? `<button onclick="borrarUltimaReto('A')" style="padding:6px 12px; border-radius:8px; border:1px solid #ccc; background:#fff0f0; color:var(--d); font-weight:bold; cursor:pointer;">⌫</button>` : ''}
                        ${canConfirmA ? `<button onclick="confirmarReto('A')" style="padding:8px 16px; border-radius:8px; border:none; background:var(--p); color:white; font-weight:bold; cursor:pointer;">Confirmar ✔</button>` : ''}
                    </div>
                </div>
                ${isReto && faseA && !confA ? `<div style="font-size:0.85rem; color:${colorA}; margin-bottom:8px; font-weight:bold; min-height:18px;">${msgA}</div>` : ''}
                ${!isReto ? `<div id="abn-panel" style="background:#eee; padding:12px; border-radius:10px; margin-bottom:15px; font-family:monospace; font-size:1.3rem; font-weight:bold; border:2px dashed #999; color:#333;"></div>` : ''}
                <div id="areaA" style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; min-height:44px;"></div>
            </div>

            <!-- CAJA AÑADO -->
            <div style="border:4px solid ${confB ? 'var(--s)' : (isReto && faseA ? '#ccc' : '#f90')}; border-radius:15px; padding:15px; background:${confB ? '#f0fff4' : '#fff'}; min-height:${isReto ? '100px' : '130px'}; opacity:${isReto && faseA ? '0.4' : '1'}; transition:all 0.3s; pointer-events:${isReto && faseA ? 'none' : 'auto'};">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <h3 style="margin:0; color:#666;">AÑADO: <span style="color:#f90;">${isReto ? (sB > 0 ? sB : '?') : sB}</span>
                        ${confB ? ' <span style="color:var(--s);">✔</span>' : ''}
                    </h3>
                    <div style="display:flex; gap:8px;">
                        ${isReto && !faseA && !confB && sB > 0 ? `<button onclick="borrarUltimaReto('B')" style="padding:6px 12px; border-radius:8px; border:1px solid #ccc; background:#fff0f0; color:var(--d); font-weight:bold; cursor:pointer;">⌫</button>` : ''}
                        ${canConfirmB ? `<button onclick="confirmarReto('B')" style="padding:8px 16px; border-radius:8px; border:none; background:#f90; color:white; font-weight:bold; cursor:pointer;">Confirmar ✔</button>` : ''}
                    </div>
                </div>
                ${isReto && !faseA && !confB ? `<div style="font-size:0.85rem; color:${colorB}; margin-bottom:8px; font-weight:bold; min-height:18px;">${msgB}</div>` : ''}
                <div id="areaB" style="display:flex; flex-wrap:wrap; gap:8px; align-items:center; min-height:44px;"></div>
            </div>

            <!-- TECLADO CUISENAIRE -->
            ${isReto && !confB ? renderTecladoCuisenaire() : ''}
        </div>
    `;

    pintarRegletas('areaA', R_state.pileA, true);
    pintarRegletas('areaB', R_state.pileB, false);

    if (!isReto) {
        updateABNText();
        if (sB === 0 && sA === (G.n1 + G.n2) && !checkPending()) saveWin();
    }

    if (isReto && confA && confB && !R_state.retoSumaIniciada) {
        R_state.retoSumaIniciada = true;
        setTimeout(() => iniciarSumaReto(), 300);
    }
}

// ─── TECLADO CUISENAIRE ───────────────────────────────────────────────────────

function renderTecladoCuisenaire() {
    const maxN = Math.max(G.n1, G.n2);
    // Siempre todas las regletas 1-9, más 10/100/1000 según el nivel
    let vals = [1,2,3,4,5,6,7,8,9];
    if (maxN >= 10)   vals.push(10);
    if (maxN >= 100)  vals.push(100);
    if (maxN >= 1000) vals.push(1000);

    const btns = vals.map(v => {
        const conf = RODS_CFG[v] || {c:'#eee'};
        const textColor = [1000, 10, 9, 8, 7].includes(v) ? 'white' : 'black';
        return `<button
            onclick="retoAgregarRegleta(${v})"
            title="Regleta ${v}"
            style="background:${conf.c}; color:${textColor}; border:2px solid rgba(0,0,0,0.25); border-radius:8px; font-weight:bold; font-size:${v >= 100 ? '0.75rem' : '0.95rem'}; padding:6px 4px; cursor:pointer; min-width:${v >= 100 ? '48px' : '40px'}; height:48px; box-shadow:0 3px 0 rgba(0,0,0,0.18); transition:transform 0.08s;"
            onmousedown="this.style.transform='translateY(2px)';this.style.boxShadow='none';"
            onmouseup="this.style.transform='';this.style.boxShadow='0 3px 0 rgba(0,0,0,0.18)';"
            ontouchstart="this.style.transform='translateY(2px)';"
            ontouchend="this.style.transform='';"
        >${v}</button>`;
    }).join('');

    const fase = R_state.retoFaseA ? 'TENGO' : 'AÑADO';
    return `
        <div style="background:#f8f8f8; border-radius:12px; padding:10px 8px; border:2px dashed #ddd;">
            <div style="font-size:0.75rem; color:#888; text-align:center; margin-bottom:6px; font-weight:bold;">
                🎨 Regletas para <strong>${fase}</strong> — toca para añadir
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:6px; justify-content:center;">
                ${btns}
            </div>
        </div>
    `;
}

// ─── ACCIONES MODO RETO ───────────────────────────────────────────────────────

function retoAgregarRegleta(val) {
    const pile   = R_state.retoFaseA ? 'pileA' : 'pileB';
    const target = R_state.retoFaseA ? G.n1 : G.n2;
    const current = R_state[pile].reduce((a, b) => a + b.val, 0);
    if (current + val > target) return; // bloqueado silenciosamente, el mensaje lo indica
    R_state[pile].push({ id: R_state.nextId++, val });
    renderRegletas();
}

function borrarUltimaReto(caja) {
    const pile = caja === 'A' ? 'pileA' : 'pileB';
    if (R_state[pile].length > 0) R_state[pile].pop();
    renderRegletas();
}

function confirmarReto(caja) {
    const pile   = caja === 'A' ? 'pileA' : 'pileB';
    const target = caja === 'A' ? G.n1 : G.n2;
    const total  = R_state[pile].reduce((a, b) => a + b.val, 0);
    if (total !== target || getOptimalProblem(R_state[pile], target)) return;
    if (caja === 'A') { R_state.retoConfA = true; R_state.retoFaseA = false; }
    else              { R_state.retoConfB = true; }
    renderRegletas();
}


// ─── INICIO FASE SUMA (tras confirmar ambas cajas en Reto) ───────────────────

function iniciarSumaReto() {
    // Combinar pileB en pileA para que el juego normal empiece con todo en TENGO
    // y pileB vacío, igual que si el usuario arrastrara las regletas manualmente.
    // Luego desactivamos el flag de reto para que renderRegletas funcione en modo normal.
    document.getElementById('chkManual').checked = false;
    R_state.retoConfA = false;
    R_state.retoConfB = false;
    R_state.retoSumaIniciada = false;
    // pileA ya tiene G.n1, pileB ya tiene G.n2 — exactamente como initRegletas normal
    renderRegletas();
}

// ─── FUNCIONES ORIGINALES (sin cambios) ──────────────────────────────────────

function pintarRegletas(containerId, lista, esA) {
    const contenedor = document.getElementById(containerId);
    const isReto = document.getElementById('chkManual').checked;
    lista.forEach(reg => {
        const conf = RODS_CFG[reg.val] || {c:'#fff', w:16};
        const div = document.createElement('div');
        let visualW = reg.val >= 100 ? (reg.val === 1000 ? 120 : 100) : conf.w / 1.5;
        div.style.cssText = `
            height: 40px; width: ${visualW}px; background: ${conf.c};
            border: 2px solid rgba(0,0,0,0.2); border-radius: 5px;
            display: flex; align-items: center; justify-content: center;
            font-weight: bold; cursor: ${isReto ? 'default' : 'pointer'}; user-select: none;
            color: ${[1000, 10, 9, 8, 7].includes(reg.val) ? 'white' : 'black'};
            box-shadow: ${R_state.selectedIds.includes(reg.id) ? '0 0 0 5px #2D9CDB' : '2px 2px 4px rgba(0,0,0,0.1)'};
            transition: transform 0.1s;
        `;
        if (reg.val >= 10) div.innerText = reg.val;
        div.onclick = (e) => {
            e.stopPropagation();
            if (isReto) return;
            if (esA) handleSelection(reg.id);
            else {
                const idx = R_state.pileB.findIndex(r => r.id === reg.id);
                if(idx !== -1) R_state.pileA.push(R_state.pileB.splice(idx, 1)[0]);
                R_state.selectedIds = [];
                renderRegletas();
            }
        };
        contenedor.appendChild(div);
    });
}

function handleSelection(id) {
    const pos = R_state.selectedIds.indexOf(id);
    if (pos > -1) R_state.selectedIds.splice(pos, 1);
    else R_state.selectedIds.push(id);

    const selectedRods = R_state.pileA.filter(r => R_state.selectedIds.includes(r.id));
    const totalSum = selectedRods.reduce((a, b) => a + b.val, 0);

    let doExchange = false, newValues = [];

    if (totalSum === 100 && selectedRods.every(r => r.val === 10)) {
        doExchange = true; newValues = [100];
    } else if (totalSum === 1000 && selectedRods.every(r => r.val === 100)) {
        doExchange = true; newValues = [1000];
    } else if (selectedRods.length >= 2 && selectedRods.every(r => r.val < 10)) {
        doExchange = true;
        if (totalSum >= 10) { newValues.push(10); if (totalSum-10>0) newValues.push(totalSum-10); }
        else newValues.push(totalSum);
    } else if (totalSum === 10 && selectedRods.some(r => r.val < 10)) {
        doExchange = true; newValues = [10];
    }

    if (doExchange) {
        R_state.pileA = R_state.pileA.filter(r => !R_state.selectedIds.includes(r.id));
        newValues.forEach(v => R_state.pileA.push({id: R_state.nextId++, val: v}));
        R_state.selectedIds = [];
    }
    renderRegletas();
}

function updateABNText() {
    const display = document.getElementById('abn-panel');
    if(!display) return;
    const items = R_state.pileA.map(r => r.val);
    let m = items.filter(v => v === 1000).length;
    let c = items.filter(v => v === 100).length;
    let d = items.filter(v => v === 10).length;
    let u = items.filter(v => v < 10);
    let parts = [];
    if (m > 0) parts.push(m * 1000);
    if (c > 0) { if (c < 10) parts.push(c * 100); else for(let i=0;i<c;i++) parts.push(100); }
    if (d > 0) { if (d < 10) parts.push(d * 10);  else for(let i=0;i<d;i++) parts.push(10); }
    u.sort((a,b)=>b-a).forEach(v => parts.push(v));
    display.innerText = parts.length > 0 ? parts.join(" + ") : "0";
}

function checkPending() {
    const items = R_state.pileA.map(r => r.val);
    const uSum = items.filter(v => v < 10).reduce((a,b)=>a+b, 0);
    const dCount = items.filter(v => v === 10).length;
    const cCount = items.filter(v => v === 100).length;
    return (uSum >= 10 || dCount >= 10 || cCount >= 10);
}

function ordenarCaja(key) {
    R_state[key].sort((a, b) => b.val - a.val);
    renderRegletas();
}

function ayudaRegletas() {
    const isReto = document.getElementById('chkManual').checked;
    if (isReto) {
        const pile   = R_state.retoFaseA ? R_state.pileA : R_state.pileB;
        const target = R_state.retoFaseA ? G.n1 : G.n2;
        const caja   = R_state.retoFaseA ? 'TENGO' : 'AÑADO';
        const sum    = pile.reduce((a,b) => a+b.val, 0);
        const falta  = target - sum;
        if (falta === 0) {
            const prob = getOptimalProblem(pile, target);
            return prob ? `${caja} suma bien, pero: ${prob}` : `¡${caja} perfecta! Pulsa Confirmar.`;
        }
        if (falta >= 1000) return `Faltan ${falta}. Usa la regleta de 1000.`;
        if (falta >= 100)  return `Faltan ${falta}. Añade la regleta de ${Math.floor(falta/100)*100}.`;
        if (falta >= 10)   return `Faltan ${falta}. Añade la regleta de ${Math.floor(falta/10)*10}.`;
        return `Faltan ${falta}. Busca la regleta del ${falta}.`;
    }
    if (checkPending()) return "¡Puedes agrupar! Selecciona 10 del mismo tipo para subir de nivel.";
    return "Traslada las regletas y ordénalas por valor.";
}