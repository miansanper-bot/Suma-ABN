let estadoSumaD = {};
let inputActivoId = null;

function initSumaDesc() {
    estadoSumaD = {};
    renderSumaDesc();
}

function renderSumaDesc() {
    const contenedor = document.getElementById('view-3');
    if (!contenedor) return;
    
    contenedor.innerHTML = `
        <div style="display:flex; flex-direction:column; align-items:center; gap:8px; width:100%;">
            <div id="msg-desc" style="min-height:25px; font-weight:bold; color:var(--p); text-align:center; font-size:0.9rem;">Descompón y suma las columnas</div>
            <div id="desc-board" style="width:100%; display:flex; justify-content:center;"></div>
            <div id="teclado-area" style="width:100%; display:flex; justify-content:center;"></div>
        </div>
    `;

    const tabla = document.createElement('div');
    tabla.style.cssText = "display: inline-grid; grid-template-columns: auto auto 1fr; gap: 4px; align-items: center; width: 98%; max-width: 450px; background:white; padding:10px; border-radius:15px; box-shadow:0 4px 10px rgba(0,0,0,0.1);";

    tabla.appendChild(createSumaRow(G.n1, 's1', false));
    tabla.appendChild(createSumaRow(G.n2, 's2', true));

    const sep = document.createElement('div');
    sep.style.cssText = "grid-column: span 3; border-bottom: 2px solid #333; margin: 5px 0;";
    tabla.appendChild(sep);

    tabla.appendChild(createSumaResultRow());
    document.getElementById('desc-board').appendChild(tabla);
    document.getElementById('teclado-area').appendChild(createTecladoSuma());
    
    seleccionarCajaSuma('s1u');
}

function createSumaRow(num, pref, conSigno) {
    const fragment = document.createDocumentFragment();
    const dNum = document.createElement('div');
    dNum.style.cssText = "font-weight: bold; min-width: 35px; text-align: right; font-size: 1rem;";
    dNum.innerHTML = conSigno ? `<span style="color:var(--s)">+</span>${num}` : num;
    fragment.appendChild(dNum);
    fragment.appendChild(createSymbolSuma('='));

    const dInputs = document.createElement('div');
    dInputs.style.cssText = "display: flex; gap: 3px; align-items: center;";

    if (G.n1 >= 100 || G.n2 >= 100) {
        dInputs.appendChild(createInpSuma(`${pref}c`, '#9b59b6', 42)); 
        dInputs.appendChild(createSymbolSuma('+'));
    }
    if (G.n1 >= 10 || G.n2 >= 10) {
        dInputs.appendChild(createInpSuma(`${pref}d`, 'var(--p)', 38)); 
        dInputs.appendChild(createSymbolSuma('+'));
    }
    dInputs.appendChild(createInpSuma(`${pref}u`, 'var(--s)', 32)); 
    
    fragment.appendChild(dInputs);
    return fragment;
}

function createSumaResultRow() {
    const fragment = document.createDocumentFragment();
    const dRes = document.createElement('div');
    dRes.id = 'suma-final-txt';
    dRes.style.cssText = "color:var(--s); font-weight:bold; text-align: right; font-size: 1rem;";
    dRes.innerText = "?";
    fragment.appendChild(dRes);
    fragment.appendChild(createSymbolSuma('='));

    const dInputs = document.createElement('div');
    dInputs.style.cssText = "display:flex; gap:3px; align-items:center; flex-wrap:wrap;";

    if (G.n1 >= 100 || G.n2 >= 100) {
        dInputs.appendChild(createInpSuma('src', '#9b59b6', 42));
        dInputs.appendChild(createSymbolSuma('+'));
    }
    if (G.n1 >= 10 || G.n2 >= 10) {
        // Contenedor de srd + posible botón de agrupamiento pegado
        const wrapD = document.createElement('div');
        wrapD.style.cssText = "display:flex; flex-direction:column; align-items:center; gap:2px;";
        wrapD.appendChild(createInpSuma('srd', 'var(--p)', 38));
        wrapD.id = 'wrap-srd';
        dInputs.appendChild(wrapD);
        dInputs.appendChild(createSymbolSuma('+'));
    }

    // Contenedor de sru + posible botón de agrupamiento pegado
    const wrapU = document.createElement('div');
    wrapU.style.cssText = "display:flex; flex-direction:column; align-items:center; gap:2px;";
    wrapU.appendChild(createInpSuma('sru', 'var(--s)', 32));
    wrapU.id = 'wrap-sru';
    dInputs.appendChild(wrapU);

    dInputs.appendChild(createSymbolSuma('='));
    const finalInp = createInpSuma('s-total', '#333', 50);
    finalInp.style.borderColor = "var(--p)";
    dInputs.appendChild(finalInp);

    fragment.appendChild(dInputs);
    return fragment;
}

function createInpSuma(id, color, width) {
    const inp = document.createElement('input');
    inp.id = id;
    inp.readOnly = true;
    inp.className = "caja-desc";
    inp.style.cssText = `width: ${width}px; height: 42px; border: 2px solid #ccc; border-radius: 6px; text-align: center; font-size: 1rem; font-weight: bold; background: white; color: ${color};`;
    inp.onclick = () => seleccionarCajaSuma(id);
    return inp;
}

function createSymbolSuma(char) {
    const s = document.createElement('span');
    s.innerText = char;
    s.style.cssText = "font-size: 0.8rem; color: #bbb; font-weight: bold; width: 8px; text-align: center;";
    return s;
}

function seleccionarCajaSuma(id) {
    if (inputActivoId) {
        const prev = document.getElementById(inputActivoId);
        if (prev) prev.style.backgroundColor = (prev.dataset.valid === "true") ? "#e8f5e9" : "white";
    }
    inputActivoId = id;
    const current = document.getElementById(id);
    if (current) current.style.backgroundColor = "#e3f2fd";
}

function createTecladoSuma() {
    const cont = document.createElement('div');
    cont.style.cssText = "margin-top: 10px; display: flex; gap: 3px; justify-content: center; width: 100%; max-width: 500px; padding: 0 5px;";
    
    "1234567890".split('').forEach(num => {
        const btn = document.createElement('button');
        btn.innerText = num;
        btn.style.cssText = "background: #444; color:white; flex: 1; height: 45px; font-size: 1.1rem; border-radius:6px; padding:0;";
        btn.onclick = () => { if(inputActivoId) document.getElementById(inputActivoId).value += num; };
        cont.appendChild(btn);
    });

    const del = document.createElement('button');
    del.innerText = "⌫";
    del.style.cssText = "background: var(--d); color:white; width: 40px; height: 45px; border-radius:6px; font-size: 1rem;";
    del.onclick = () => {
        if (inputActivoId) {
            const el = document.getElementById(inputActivoId);
            el.value = el.value.slice(0, -1);
        }
    };
    cont.appendChild(del);

    const ok = document.createElement('button');
    ok.innerText = "OK";
    ok.style.cssText = "background: var(--s); color:white; width: 45px; height: 45px; border-radius:6px; font-weight:bold;";
    ok.onclick = validarPasoSuma;
    cont.appendChild(ok);

    return cont;
}

// ─── VALIDACIÓN ───────────────────────────────────────────────────────────────

function validarPasoSuma() {
    const el = document.getElementById(inputActivoId);
    if (!el || el.value === "") return;
    const val = parseInt(el.value);
    const isReto = document.getElementById('chkManual').checked;
    let correcto = false;

    // 1. Descomposición de sumandos (s1x / s2x)
    if (inputActivoId.startsWith('s1') || inputActivoId.startsWith('s2')) {
        const sumando = inputActivoId.startsWith('s1') ? G.n1 : G.n2;
        const pos = inputActivoId.slice(-1);
        const realU = sumando % 10;
        const realD = Math.floor((sumando % 100) / 10) * 10;
        const realC = Math.floor(sumando / 100) * 100;
        if (pos === 'u' && val === realU) correcto = true;
        if (pos === 'd' && val === realD) correcto = true;
        if (pos === 'c' && val === realC) correcto = true;
    }

    // 2. Columnas de resultado (src / srd / sru)
    else if (inputActivoId.startsWith('sr')) {
        const pos = inputActivoId.slice(-1);
        const v1 = parseInt(document.getElementById(`s1${pos}`)?.value || 0);
        const v2 = parseInt(document.getElementById(`s2${pos}`)?.value || 0);
        const sumaColumna = v1 + v2;

        if (isReto) {
            // MODO RETO: se acepta cualquier valor positivo al pulsar OK.
            // Solo se comprobará que todo cuadre cuando el alumno introduzca el total.
            correcto = val >= 0;
        } else {
            // MODO NORMAL: el valor debe ser exactamente la suma de la columna.
            if (val === sumaColumna) {
                correcto = true;
                // Mostrar botón de agrupamiento pegado a la casilla si hace falta
                if (pos === 'u' && val >= 10) mostrarBotonAgruparJunto('u', val);
                if (pos === 'd' && val >= 100) mostrarBotonAgruparJunto('d', val);
            }
        }
    }

    // 3. Total final
    else if (inputActivoId === 's-total') {
        if (val === (G.n1 + G.n2)) {
            if (!isReto && hayPendientes()) {
                setMsg("⚠️ El total es correcto, pero debes agrupar primero.", 'var(--d)');
                return;
            }
            correcto = true;
            document.getElementById('suma-final-txt').innerText = val;
            saveWin();
        }
    }

    if (correcto) {
        el.style.borderColor = "var(--s)";
        el.style.backgroundColor = "#e8f5e9";
        el.dataset.valid = "true";
        setMsg("¡Bien hecho!", 'var(--s)');
    } else {
        el.animate([
            {transform:'translateX(0)'},{transform:'translateX(5px)'},
            {transform:'translateX(-5px)'},{transform:'translateX(0)'}
        ], 300);
        setTimeout(() => { el.value = ''; }, 300);
        setMsg("Revisa ese valor.", 'var(--d)');
    }
}

// ─── AGRUPAMIENTO AUTOMÁTICO — botón pegado a la casilla (modo normal) ────────

function mostrarBotonAgruparJunto(tipo, val) {
    if (tipo === 'u') {
        const wrap = document.getElementById('wrap-sru');
        if (!wrap) return;
        // Quitar botón previo si lo hubiera
        const prev = document.getElementById('btn-agrupar-u');
        if (prev) prev.remove();

        const dec = Math.floor(val / 10);
        const btn = document.createElement('button');
        btn.id = 'btn-agrupar-u';
        btn.innerHTML = `${dec * 10}U→${dec}D ✨`;
        btn.style.cssText = "background:var(--w); border:2px solid #e0a800; border-radius:8px; font-weight:bold; font-size:0.72rem; padding:3px 6px; cursor:pointer; white-space:nowrap;";
        btn.onclick = () => ejecutarAgrupar('u');
        wrap.appendChild(btn);
        setMsg("💡 Agrupa las unidades sobrantes en decenas.", 'var(--p)');
    } else {
        const wrap = document.getElementById('wrap-srd');
        if (!wrap) return;
        const prev = document.getElementById('btn-agrupar-d');
        if (prev) prev.remove();

        const cen = Math.floor(val / 100);
        const btn = document.createElement('button');
        btn.id = 'btn-agrupar-d';
        btn.innerHTML = `${cen * 100}D→${cen}C ✨`;
        btn.style.cssText = "background:var(--w); border:2px solid #e0a800; border-radius:8px; font-weight:bold; font-size:0.72rem; padding:3px 6px; cursor:pointer; white-space:nowrap;";
        btn.onclick = () => ejecutarAgrupar('d');
        wrap.appendChild(btn);
        setMsg("💡 Agrupa las decenas sobrantes en centenas.", 'var(--p)');
    }
}

function ejecutarAgrupar(tipo) {
    if (tipo === 'u') {
        const u = document.getElementById('sru');
        const d = document.getElementById('srd');
        const uVal = parseInt(u.value) || 0;
        const decenas = Math.floor(uVal / 10) * 10;
        u.value = uVal - decenas;
        d.value = (parseInt(d.value) || 0) + decenas;
        u.style.borderColor = "var(--s)";
        u.style.backgroundColor = "#e8f5e9";
        u.dataset.valid = "true";
        const btn = document.getElementById('btn-agrupar-u');
        if (btn) btn.remove();
        setMsg(`¡${decenas} unidades → ${decenas / 10} decena${decenas / 10 > 1 ? 's' : ''}!`, 'var(--s)');
        // Si ahora srd también supera 100, mostrar botón encadenado
        const dVal = parseInt(d.value) || 0;
        if (dVal >= 100) mostrarBotonAgruparJunto('d', dVal);
    } else {
        const d = document.getElementById('srd');
        const c = document.getElementById('src');
        const dVal = parseInt(d.value) || 0;
        const centenas = Math.floor(dVal / 100) * 100;
        d.value = dVal - centenas;
        c.value = (parseInt(c.value) || 0) + centenas;
        d.style.borderColor = "var(--s)";
        d.style.backgroundColor = "#e8f5e9";
        d.dataset.valid = "true";
        const btn = document.getElementById('btn-agrupar-d');
        if (btn) btn.remove();
        setMsg(`¡${centenas} decenas → ${centenas / 100} centena${centenas / 100 > 1 ? 's' : ''}!`, 'var(--s)');
    }
}

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function setMsg(txt, color) {
    const el = document.getElementById('msg-desc');
    if (!el) return;
    el.innerText = txt;
    el.style.color = color || 'var(--p)';
}

function hayPendientes() {
    const u = parseInt(document.getElementById('sru')?.value || 0);
    const d = parseInt(document.getElementById('srd')?.value || 0);
    return (u >= 10 || d >= 100);
}

// ─── AYUDA PROFESOR ───────────────────────────────────────────────────────────

function ayudaSumaDesc() {
    const isReto = document.getElementById('chkManual').checked;

    // 1. Descomposición de sumandos
    for (const id of ['s1c','s1d','s1u','s2c','s2d','s2u']) {
        const el = document.getElementById(id);
        if (el && el.value === "") {
            const num = id.startsWith('s1') ? G.n1 : G.n2;
            if (id.endsWith('c')) return `¿Cuántas centenas tiene el ${num}? (Ej: 100, 200...)`;
            if (id.endsWith('d')) return `¿Qué valor tienen las decenas en el ${num}?`;
            if (id.endsWith('u')) return `¿Cuántas unidades sueltas hay en el ${num}?`;
        }
    }

    // 2. Columnas de resultado vacías
    for (const id of ['src','srd','sru']) {
        const el = document.getElementById(id);
        if (el && el.value === "") {
            if (id === 'src') return "Suma todas las centenas de la columna.";
            if (id === 'srd') return "Suma los valores azules (decenas) de la columna.";
            if (id === 'sru') return "Suma las unidades de la derecha.";
        }
    }

    // 3. Reagrupamiento pendiente (solo modo normal, en Reto el total lo resuelve todo)
    if (!isReto && hayPendientes()) {
        const u = parseInt(document.getElementById('sru')?.value || 0);
        const d = parseInt(document.getElementById('srd')?.value || 0);
        if (u >= 10) {
            const dec = Math.floor(u / 10);
            return `Tienes ${u} unidades. Pulsa el botón para convertir ${dec * 10} en ${dec} decena${dec > 1 ? 's' : ''}.`;
        }
        if (d >= 100) {
            const cen = Math.floor(d / 100);
            return `Tienes ${d} decenas. Pulsa el botón para convertir ${cen * 100} en ${cen} centena${cen > 1 ? 's' : ''}.`;
        }
    }

    if (isReto && hayPendientes()) {
        const u = parseInt(document.getElementById('sru')?.value || 0);
        const d = parseInt(document.getElementById('srd')?.value || 0);
        if (u >= 10) return `Tienes ${u} unidades. Escribe ${u % 10} en unidades y suma ${Math.floor(u/10)} a las decenas.`;
        if (d >= 100) return `Tienes ${d} decenas. Escribe ${d % 100} en decenas y suma ${Math.floor(d/100)} a las centenas.`;
    }

    // 4. Total final
    if (document.getElementById('s-total')?.value === "") {
        return "¡Ya casi está! Suma los resultados finales para hallar el total.";
    }

    return "¡Lo has conseguido! Dale a la 🎲 para un nuevo reto.";
}