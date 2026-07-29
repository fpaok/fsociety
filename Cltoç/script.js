/* Convierte texto normal a binario (8 bits por caracter), solo para decorar */
function textToBinary(str){
  return str.split('').map(c => c.charCodeAt(0).toString(2).padStart(8,'0')).join(' ');
}

async function loadContent(){
  const res = await fetch('content.json');
  if(!res.ok) throw new Error('No se pudo cargar content.json');
  return res.json();
}

function renderPage(data){
  document.title = data.servidor.pageTitle;

  // ---- HERO ----
  document.getElementById('heroCrest').textContent = data.servidor.crest;
  document.getElementById('heroCipher').textContent = textToBinary(data.servidor.nombre.slice(0,4));
  const titleEl = document.getElementById('heroTitle');
  titleEl.querySelector('.glitch').setAttribute('data-text', data.servidor.nombre);
  titleEl.querySelector('.glitch').textContent = data.servidor.nombre;
  document.getElementById('heroTagline').textContent = data.servidor.tagline;
  document.getElementById('heroCta').textContent = data.servidor.ctaTexto + ' ';
  document.getElementById('heroCta').appendChild(Object.assign(document.createElement('span'), {className:'arrow', textContent:'→'}));
  document.getElementById('heroCta').href = data.servidor.invitacion;
  document.getElementById('scrollHint').textContent = data.servidor.scrollHint;

  // ---- ANTES DE ENTRAR ----
  document.getElementById('antesEyebrow').textContent = data.antesDeEntrar.eyebrow;
  document.getElementById('antesTitulo').textContent = data.antesDeEntrar.titulo;
  const antesBox = document.getElementById('antesParrafos');
  data.antesDeEntrar.parrafos.forEach(txt => {
    const p = document.createElement('p');
    p.textContent = txt;
    antesBox.appendChild(p);
  });
  document.getElementById('antesFirma').textContent = data.antesDeEntrar.firma;

  // ---- ORIGEN ----
  document.getElementById('origenEyebrow').textContent = data.origen.eyebrow;
  document.getElementById('origenTitulo').textContent = data.origen.titulo;
  document.getElementById('origenBinline').textContent = textToBinary(data.origen.titulo);
  const origenBox = document.getElementById('origenParrafos');
  data.origen.parrafos.forEach(txt => {
    const p = document.createElement('p');
    p.textContent = txt;
    origenBox.appendChild(p);
  });

  // ---- MENSAJE SECRETO / TERMINAL ----
  document.getElementById('mensajeEyebrow').textContent = data.mensajeSecreto.eyebrow;
  document.getElementById('mensajeTitulo').textContent = data.mensajeSecreto.titulo;
  const linea1 = document.getElementById('terminalLine1');
  const linea2 = document.getElementById('terminalLine2');
  const bin = textToBinary(data.mensajeSecreto.mensajeDecodificado);
  const mitad = Math.ceil(bin.length/2);
  linea1.textContent = bin.slice(0, mitad);
  linea2.textContent = bin.slice(mitad);

  // ---- PACTO ----
  document.getElementById('pactoEyebrow').textContent = data.pacto.eyebrow;
  document.getElementById('pactoTitulo').textContent = data.pacto.titulo;
  const pactoBox = document.getElementById('pactoLista');
  data.pacto.reglas.forEach(regla => {
    const item = document.createElement('div');
    item.className = 'pacto-item';
    item.innerHTML = `
      <div class="numeral">${regla.numeral}</div>
      <div>
        <h3>${regla.titulo}</h3>
        <p>${regla.texto}</p>
      </div>`;
    pactoBox.appendChild(item);
  });

  // ---- CIRCULOS ----
  document.getElementById('circulosEyebrow').textContent = data.circulos.eyebrow;
  document.getElementById('circulosTitulo').textContent = data.circulos.titulo;
  const circulosBox = document.getElementById('circulosGrid');
  data.circulos.canales.forEach(c => {
    const card = document.createElement('div');
    card.className = 'circulo';
    card.innerHTML = `
      <div class="mark">${c.numero}</div>
      <h3>${c.nombre}</h3>
      <p>${c.texto}</p>`;
    circulosBox.appendChild(card);
  });

  // ---- INICIADOS ----
  document.getElementById('iniciadosEyebrow').textContent = data.iniciados.eyebrow;
  document.getElementById('iniciadosTitulo').textContent = data.iniciados.titulo;
  const iniciadosBox = document.getElementById('iniciadosLista');
  data.iniciados.testimonios.forEach(t => {
    const q = document.createElement('div');
    q.className = 'quote';
    q.innerHTML = `<p>"${t.texto}"</p><div class="who">— ${t.autor}</div>`;
    iniciadosBox.appendChild(q);
  });

  // ---- FAQ ----
  document.getElementById('faqEyebrow').textContent = data.faq.eyebrow;
  document.getElementById('faqTitulo').textContent = data.faq.titulo;
  const faqBox = document.getElementById('faqLista');
  data.faq.preguntas.forEach(f => {
    const det = document.createElement('details');
    det.className = 'faq';
    det.innerHTML = `<summary>${f.pregunta}</summary><p>${f.respuesta}</p>`;
    faqBox.appendChild(det);
  });

  // ---- FINAL ----
  document.getElementById('finalTitulo').textContent = data.final.titulo;
  document.getElementById('finalTexto').textContent = data.final.texto;
  const finalCta = document.getElementById('finalCta');
  finalCta.textContent = data.final.ctaTexto + ' ';
  finalCta.appendChild(Object.assign(document.createElement('span'), {className:'arrow', textContent:'→'}));
  finalCta.href = data.servidor.invitacion;

  // ---- FOOTER ----
  document.getElementById('footerTexto').textContent = data.footer.texto;
  document.getElementById('eggRaw').textContent = textToBinary(data.footer.eggMensajeOculto) + ' (haz clic para descifrar)';
  document.getElementById('eggRevealed').textContent = data.footer.eggMensajeOculto;

  return data;
}

/* ---------- Lluvia de binario en el hero (canvas) ---------- */
function startMatrixRain(){
  const canvas = document.getElementById('matrixCanvas');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let cols, drops;

  function resize(){
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
    cols = Math.floor(canvas.width / 18);
    drops = new Array(cols).fill(0).map(() => Math.random() * -50);
  }
  window.addEventListener('resize', resize);
  resize();

  function draw(){
    ctx.fillStyle = 'rgba(6,4,4,0.15)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.font = '15px "JetBrains Mono", monospace';
    for(let i = 0; i < cols; i++){
      const char = Math.random() > 0.5 ? '1' : '0';
      const x = i * 18;
      const y = drops[i] * 18;
      const grad = Math.random();
      ctx.fillStyle = grad > 0.85 ? '#ff2a2a' : 'rgba(163,14,14,0.55)';
      ctx.fillText(char, x, y);
      if(y > canvas.height && Math.random() > 0.975){ drops[i] = 0; }
      drops[i]++;
    }
  }

  if(!reduceMotion){
    setInterval(draw, 55);
  } else {
    ctx.fillStyle = 'rgba(6,4,4,1)';
    ctx.fillRect(0,0,canvas.width,canvas.height);
  }
}

/* ---------- Columnas de binario laterales ---------- */
function startBinaryRails(){
  const makeCol = (el) => {
    let str = '';
    for(let i=0;i<200;i++){ str += (Math.random()>0.5?'1':'0'); str += (i%8===7)?'\n':''; }
    el.textContent = str + '\n' + str;
  };
  const left = document.getElementById('railLeft');
  const right = document.getElementById('railRight');
  if(left) makeCol(left);
  if(right) makeCol(right);
}

/* ---------- Terminal: escribe el mensaje decodificado al hacer scroll ---------- */
function startTerminalDecode(mensaje){
  const el = document.getElementById('decodedLine');
  const box = document.getElementById('terminalBox');
  let done = false;

  function typeOut(){
    if(done) return;
    done = true;
    let i = 0;
    const speed = 45;
    function step(){
      if(i <= mensaje.length){
        el.innerHTML = mensaje.slice(0, i) + '<span class="cursor"></span>';
        i++;
        setTimeout(step, speed);
      } else {
        el.innerHTML = mensaje + '<span class="cursor"></span>';
      }
    }
    step();
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => { if(entry.isIntersecting){ typeOut(); } });
  }, { threshold: 0.4 });
  observer.observe(box);
}

/* ---------- Easter egg del footer ---------- */
function startEasterEgg(){
  document.getElementById('egg').addEventListener('click', function(){
    this.classList.toggle('open');
  });
}

/* ---------- Gotas de sangre en cada divisor ---------- */
function spawnBloodDrips(){
  document.querySelectorAll('.blood-divider').forEach(div => {
    const count = 60;
    for (let i = 0; i < count; i++){
      const drip = document.createElement('div');
      drip.className = 'drip';
      const h = 8 + Math.random() * 70;
      drip.style.height = h + 'px';
      drip.style.animationDelay = (Math.random() * 5).toFixed(2) + 's';
      drip.style.opacity = (0.4 + Math.random() * 0.6).toFixed(2);
      div.appendChild(drip);
    }
  });
}

/* ---------- Arranque ---------- */
(async function init(){
  try{
    const data = await loadContent();
    renderPage(data);
    startTerminalDecode(data.mensajeSecreto.mensajeDecodificado);
  }catch(err){
    console.error(err);
    // Si se abre el archivo directamente con doble clic (file://), fetch() puede fallar por CORS.
    // Aviso visual simple para que se sepa que falta un servidor local.
    const hero = document.querySelector('.hero');
    const warning = document.createElement('p');
    warning.style.cssText = 'color:#ff2a2a;font-family:monospace;z-index:5;position:relative;padding:0 24px;text-align:center;';
    warning.textContent = 'No se pudo cargar content.json. Abre esta carpeta con Live Server (o cualquier servidor local) en lugar de abrir el HTML directamente.';
    hero.appendChild(warning);
  }
  startMatrixRain();
  startBinaryRails();
  startEasterEgg();
  spawnBloodDrips();
})();
