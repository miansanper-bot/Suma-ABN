// --- MÓDULO REJILLA CON TECLADO INTEGRADO ---

let G_Rej = {
    n1: 0, n2: 0, currA: 0, currB: 0,
    history: [], finished: false,
    activeInputId: 'inp-move',
    profePaso: 0  // nivel de pista que el profe ha dado ya
};

function initRejilla() {
    G_Rej.n1 = G.n1; G_Rej.n2 = G.n2;
    G_Rej.currA = G.n1; G_Rej.currB = G.n2;
    G_Rej.history = []; G_Rej.finished = false; G_Rej.profePaso = 0;
    G_Rej.activeInputId = 'inp-move';

    const isReto = document.getElementById('chkManual').checked;
    const v2 = document.getElementById('view-2');

    if (isReto) {
        // ── MODO RETO: tres columnas editables (comportamiento original) ──
        v2.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; gap:10px; width:100%; max-width:600px; margin:0 auto; padding:5px;">
                <div id="rej-msg" style="text-align:center; font-weight:bold; color:#d35400; min-height:22px; font-size:0.9rem; padding:5px;"></div>

                <div style="width:100%; background:white; border-radius:15px; box-shadow:0 4px 15px rgba(0,0,0,0.1); overflow:hidden;">
                    <table style="width:100%; border-collapse:collapse; text-align:center; font-size:1.1rem;">
                        <thead style="background:#444; color:white;">
                            <tr>
                                <th style="padding:12px; width:30%;">PASO</th>
                                <th style="padding:12px; width:35%;">TENGO</th>
                                <th style="padding:12px; width:35%;">QUEDA</th>
                            </tr>
                        </thead>
                        <tbody id="rej-body"></tbody>
                        <tfoot id="rej-input-row" style="background:#f1f8ff; border-top:2px solid #2D9CDB;">
                            <tr>
                                <td style="padding:10px;">
                                    <input type="number" id="inp-move" readonly onclick="G_Rej.activeInputId='inp-move'"
                                           style="width:85%; height:45px; text-align:center; border:2px solid #2D9CDB; border-radius:8px; font-weight:bold; font-size:1.2rem; background:white !important;">
                                </td>
                                <td style="padding:10px;">
                                    <input type="number" id="inp-acc" readonly onclick="G_Rej.activeInputId='inp-acc'"
                                           style="width:85%; height:45px; text-align:center; border:2px solid #ccc; border-radius:8px; font-size:1.1rem; background:white !important;">
                                </td>
                                <td style="padding:10px;">
                                    <input type="number" id="inp-rem" readonly onclick="G_Rej.activeInputId='inp-rem'"
                                           style="width:85%; height:45px; text-align:center; border:2px solid #ccc; border-radius:8px; font-size:1.1rem; background:white !important;">
                                </td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <div id="rej-keyboard" style="width:100%; background:#f1f1f1; padding:10px; border-radius:15px; display:flex; align-items:center; gap:5px; justify-content:center;">
                    ${[1,2,3,4,5,6,7,8,9,0].map(n =>
                        `<button onclick="typeNumRej(${n})" style="flex:1; height:45px; min-width:30px; font-weight:bold; background:#ffffff !important; color:#333 !important; border:2px solid #ccc !important; border-radius:8px; cursor:pointer; font-size:1.1rem;">${n}</button>`
                    ).join('')}
                    <button onclick="clearInputRej()" style="width:45px; height:45px; background:#ffcccc !important; color:#a00 !important; border:2px solid #e57373 !important; border-radius:8px; font-weight:bold; cursor:pointer; font-size:1.2rem;">←</button>
                    <button id="btn-next-step" onclick="processStepReto()" style="width:50px; height:45px; background:#2ecc71 !important; color:white !important; border:2px solid #27ae60 !important; border-radius:8px; font-weight:bold; font-size:1.2rem; cursor:pointer; display:none;">OK</button>
                </div>
            </div>
        `;
    } else {
        // ── MODO NORMAL: solo columna PASO editable, sugerencia pedagógica ──
        v2.innerHTML = `
            <div style="display:flex; flex-direction:column; align-items:center; gap:10px; width:100%; max-width:600px; margin:0 auto; padding:5px;">
                <div id="rej-msg" style="text-align:center; font-weight:bold; color:#d35400; min-height:22px; font-size:0.9rem; padding:5px;"></div>
                <div style="width:100%; background:white; border-radius:15px; box-shadow:0 4px 15px rgba(0,0,0,0.1); overflow:hidden;">
                    <table style="width:100%; border-collapse:collapse; text-align:center; font-size:1.1rem;">
                        <thead style="background:#444; color:white;">
                            <tr>
                                <th style="padding:12px; width:30%;">PASO</th>
                                <th style="padding:12px; width:35%;">TENGO</th>
                                <th style="padding:12px; width:35%;">QUEDA</th>
                            </tr>
                        </thead>
                        <tbody id="rej-body"></tbody>
                        <tfoot id="rej-input-row" style="background:#f1f8ff; border-top:2px solid #2D9CDB;">
                            <tr>
                                <td style="padding:10px;">
                                    <input type="number" id="inp-move" readonly
                                           style="width:85%; height:45px; text-align:center; border:2px solid #2D9CDB; border-radius:8px; font-weight:bold; font-size:1.2rem; background:white !important;">
                                </td>
                                <td style="padding:10px; color:#888; font-weight:bold; font-size:1.1rem;" id="cell-acc">—</td>
                                <td style="padding:10px; color:#e67e22; font-weight:bold; font-size:1.1rem;" id="cell-rem">—</td>
                            </tr>
                        </tfoot>
                    </table>
                </div>

                <div id="rej-keyboard" style="width:100%; background:#f1f1f1; padding:10px; border-radius:15px; display:flex; align-items:center; gap:5px; justify-content:center;">
                    ${[1,2,3,4,5,6,7,8,9,0].map(n =>
                        `<button onclick="typeNumRejNormal(${n})" style="flex:1; height:45px; min-width:30px; font-weight:bold; background:#ffffff !important; color:#333 !important; border:2px solid #ccc !important; border-radius:8px; cursor:pointer; font-size:1.1rem;">${n}</button>`
                    ).join('')}
                    <button onclick="clearInputRejNormal()" style="width:45px; height:45px; background:#ffcccc !important; color:#a00 !important; border:2px solid #e57373 !important; border-radius:8px; font-weight:bold; cursor:pointer; font-size:1.2rem;">←</button>
                    <button id="btn-next-step" onclick="processStepNormal()" style="width:50px; height:45px; background:#2ecc71 !important; color:white !important; border:2px solid #27ae60 !important; border-radius:8px; font-weight:bold; font-size:1.2rem; cursor:pointer; display:none;">OK</button>
                </div>
            </div>
        `;
    }

    renderRejilla();
}

// ─── SUGERENCIA PEDAGÓGICA (igual que la rana) ────────────────────────────────

function getSugerenciaRejilla() {
    // Siempre 3 pasos fijos:
    //   Paso 1: unidades hasta la próxima decena exacta
    //   Paso 2: decenas hasta la próxima centena exacta
    //   Paso 3: lo que reste hasta el objetivo
    const curr   = G_Rej.currA;
    const target = G_Rej.currA + G_Rej.currB;
    if (G_Rej.currB <= 0) return null;

    // Paso 1: unidades que faltan para la próxima decena
    const restosDecena = curr % 10;
    if (restosDecena !== 0) {
        const salto = 10 - restosDecena;
        if (curr + salto <= target) return { val: salto, paso: 1, hint: 'Busca la siguiente decena exacta.' };
        return { val: G_Rej.currB, paso: 3, hint: 'Da el salto final hasta el objetivo.' };
    }

    // Paso 2: decenas que faltan para la próxima centena
    const restosCentena = curr % 100;
    if (restosCentena !== 0) {
        const salto = 100 - restosCentena;
        if (curr + salto <= target) return { val: salto, paso: 2, hint: 'Ahora busca la siguiente centena exacta.' };
        return { val: G_Rej.currB, paso: 3, hint: 'Da el salto final hasta el objetivo.' };
    }

    // Paso 3: lo que queda
    if (G_Rej.currB > 0) return { val: G_Rej.currB, paso: 3, hint: 'Por último, añade lo que queda hasta el objetivo.' };

    return null;
}

// ─── MODO NORMAL ──────────────────────────────────────────────────────────────

function typeNumRejNormal(n) {
    const el = document.getElementById('inp-move');
    if (el && el.value.length < 4) {
        el.value += n;
        actualizarPreviewNormal();
    }
}

function clearInputRejNormal() {
    const el = document.getElementById('inp-move');
    if (el) { el.value = el.value.slice(0, -1); }
    actualizarPreviewNormal();
}

// Calcula y muestra en tiempo real TENGO y QUEDA según el salto escrito
function actualizarPreviewNormal() {
    const el = document.getElementById('inp-move');
    const val = parseInt(el.value);
    const cellAcc = document.getElementById('cell-acc');
    const cellRem = document.getElementById('cell-rem');
    const btn = document.getElementById('btn-next-step');

    if (!val || val <= 0) {
        if (cellAcc) cellAcc.innerText = '—';
        if (cellRem) cellRem.innerText = '—';
        if (btn) btn.style.display = 'none';
        return;
    }

    if (val > G_Rej.currB) {
        msgRej(`⛔ Solo puedes mover hasta ${G_Rej.currB}`);
        if (cellAcc) cellAcc.innerText = '—';
        if (cellRem) cellRem.innerText = '—';
        if (btn) btn.style.display = 'none';
        return;
    }

    msgRej('');
    if (cellAcc) cellAcc.innerText = G_Rej.currA + val;
    if (cellRem) cellRem.innerText = G_Rej.currB - val;
    if (btn) btn.style.display = 'block';
}

function processStepNormal() {
    const val = parseInt(document.getElementById('inp-move').value);
    if (!val || val <= 0) return;
    if (val > G_Rej.currB) return msgRej(`⛔ Solo puedes mover hasta ${G_Rej.currB}`);

    G_Rej.currA += val;
    G_Rej.currB -= val;
    G_Rej.history.push({ move: val, acc: G_Rej.currA, rem: G_Rej.currB });
    G_Rej.profePaso = 0;
    msgRej('');

    if (G_Rej.currB === 0) {
        G_Rej.finished = true;
        renderRejilla();
        saveWin();
    } else {
        renderRejilla();
    }
}

// ─── MODO RETO (comportamiento original) ─────────────────────────────────────

function typeNumRej(n) {
    const el = document.getElementById(G_Rej.activeInputId);
    if (el && el.value.length < 4) {
        el.value += n;
        checkInputsRej();
        el.style.borderColor = "#2ecc71";
    }
}

function clearInputRej() {
    const el = document.getElementById(G_Rej.activeInputId);
    if (el && el.value.length > 0) {
        el.value = el.value.slice(0, -1);
        checkInputsRej();
    }
}

function checkInputsRej() {
    const m = document.getElementById('inp-move')?.value;
    const a = document.getElementById('inp-acc')?.value;
    const r = document.getElementById('inp-rem')?.value;
    const btn = document.getElementById('btn-next-step');
    if (btn) btn.style.display = (m && a && r) ? 'block' : 'none';
}

function processStepReto() {
    const valMove = parseInt(document.getElementById('inp-move').value);
    const valAcc  = parseInt(document.getElementById('inp-acc').value);
    const valRem  = parseInt(document.getElementById('inp-rem').value);

    if (valMove > G_Rej.currB) return msgRej("No puedes mover más de lo que queda.");
    if (valAcc !== (G_Rej.currA + valMove)) return msgRej("Revisa la suma de 'TENGO'.");
    if (valRem !== (G_Rej.currB - valMove)) return msgRej("Revisa la resta de 'QUEDA'.");

    G_Rej.currA = valAcc;
    G_Rej.currB = valRem;
    G_Rej.history.push({ move: valMove, acc: valAcc, rem: valRem });
    G_Rej.profePaso = 0;
    msgRej('');

    if (G_Rej.currB === 0) {
        G_Rej.finished = true;
        renderRejilla();
        saveWin();
    } else {
        renderRejilla();
    }
}

// ─── RENDER COMÚN ─────────────────────────────────────────────────────────────

function renderRejilla() {
    const tbody = document.getElementById('rej-body');
    if (!tbody) return;

    tbody.innerHTML = `
        <tr style="background:#f9f9f9; color:#888; font-size:0.9rem;">
            <td>Inicio</td><td>${G_Rej.n1}</td><td>${G_Rej.n2}</td>
        </tr>
    `;

    G_Rej.history.forEach(step => {
        const tr = document.createElement('tr');
        tr.style.borderBottom = "1px solid #eee";
        tr.innerHTML = `
            <td style="color:#2D9CDB; font-weight:bold; padding:12px;">+ ${step.move}</td>
            <td style="font-weight:bold;">${step.acc}</td>
            <td style="color:#e67e22;">${step.rem}</td>
        `;
        tbody.appendChild(tr);
    });

    const inputRow = document.getElementById('rej-input-row');
    const keyboard = document.getElementById('rej-keyboard');

    if (G_Rej.finished) {
        if (inputRow) inputRow.style.display = 'none';
        if (keyboard) keyboard.style.display = 'none';
    } else {
        const isReto = document.getElementById('chkManual').checked;
        // Resetear input de salto
        const inpMove = document.getElementById('inp-move');
        if (inpMove) inpMove.value = '';

        if (isReto) {
            const inpAcc = document.getElementById('inp-acc');
            const inpRem = document.getElementById('inp-rem');
            if (inpAcc) inpAcc.value = '';
            if (inpRem) inpRem.value = '';
            const btn = document.getElementById('btn-next-step');
            if (btn) btn.style.display = 'none';
            G_Rej.activeInputId = 'inp-move';
        } else {
            // En modo normal resetear preview
            const cellAcc = document.getElementById('cell-acc');
            const cellRem = document.getElementById('cell-rem');
            if (cellAcc) cellAcc.innerText = '—';
            if (cellRem) cellRem.innerText = '—';
            const btn = document.getElementById('btn-next-step');
            if (btn) btn.style.display = 'none';
        }
    }
}

function msgRej(txt) {
    const m = document.getElementById('rej-msg');
    if (m) m.innerText = txt || '';
}

function ayudaRejilla() {
    if (G_Rej.finished) return '¡Lo has conseguido! Pulsa 🎲 para un nuevo reto.';
    const s = getSugerenciaRejilla();
    if (!s) return '¡Ya llegaste! Pulsa OK para terminar.';
    return s.hint;
}