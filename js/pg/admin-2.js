(function(){
var $=CB.$,$$=CB.$$,esc=CB.esc, cfg, timer, st=$('#saved');
function save(){
  clearTimeout(timer); st.textContent='Salvando…';
  timer=setTimeout(function(){CB.save(cfg).then(function(){st.textContent='Alterações salvas e publicadas no site.'}).catch(function(e){st.textContent='Guardei neste aparelho, mas não consegui publicar no site. '+((e&&e.message)||'Confira a internet e mude de novo.')})},600);
}
/* fotos enviadas são reduzidas antes de guardar */
function toData(file){return new Promise(function(res,rej){var u=URL.createObjectURL(file),im=new Image();im.onload=function(){var k=Math.min(1,1400/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.82))};im.onerror=function(){rej(new Error('img'))};im.src=u})}
function files(input){return Promise.all(Array.prototype.slice.call(input.files).map(toData)).then(function(a){input.value='';return a})}

/* editor de lista de fotos: várias fotos, ordem e remoção */
function photos(host,arr,o){
  o=o||{};
  function draw(){
    host.innerHTML=''; var grid=document.createElement('div'); grid.className='pe';
    if(!o.max||arr.length<o.max){
      var up=document.createElement('div'); up.className='pe__up';
      up.innerHTML='<label class="btn btn--sm btn--teal">Enviar fotos do aparelho<input type="file" accept="image/*" multiple aria-label="Enviar fotos do aparelho"></label><span class="small">'+(arr.length?arr.length+(arr.length>1?' fotos':' foto'):'Nenhuma foto ainda')+(o.max?' (máximo '+o.max+')':'')+'</span>';
      up.querySelector('input').addEventListener('change',function(e){files(e.target).then(function(a){a.forEach(function(s){if(!o.max||arr.length<o.max)arr.push(s)});draw();save()})});
      host.appendChild(up);
    }
    arr.forEach(function(src,i){
      var t=document.createElement('div'); t.className='pe__t';
      t.innerHTML='<img src="'+esc(src)+'" alt="Foto '+(i+1)+'">'+(i?'<button type="button" class="mv" aria-label="Mover a foto '+(i+1)+' para antes">‹</button>':'')+'<button type="button" class="rm" aria-label="Remover a foto '+(i+1)+'">×</button>';
      t.querySelector('.rm').addEventListener('click',function(){arr.splice(i,1);draw();save()});
      var mv=t.querySelector('.mv'); if(mv)mv.addEventListener('click',function(){arr.splice(i-1,0,arr.splice(i,1)[0]);draw();save()});
      grid.appendChild(t);
    });
    if(!o.max||arr.length<o.max){
      var add=document.createElement('label'); add.className='pe__add'; add.innerHTML='<span>Adicionar fotos</span><input type="file" accept="image/*" multiple aria-label="Adicionar fotos">';
      add.querySelector('input').addEventListener('change',function(e){files(e.target).then(function(a){a.forEach(function(s){if(!o.max||arr.length<o.max)arr.push(s)});draw();save()})});
      grid.appendChild(add);
    }
    host.appendChild(grid);
    var row=document.createElement('div'); row.className='pe__link'; row.style.marginTop='10px';
    row.innerHTML='<input type="url" placeholder="Ou cole aqui o link de uma foto" aria-label="Link de uma foto"><button type="button" class="btn btn--sm btn--line">Adicionar link</button>';
    row.querySelector('button').addEventListener('click',function(){var v=row.querySelector('input').value.trim();if(/^https?:\/\//.test(v)&&(!o.max||arr.length<o.max)){arr.push(v);draw();save()}});
    host.appendChild(row);
  }
  draw();
}

/* itens do cardápio */
function itens(key){
  var host=$('#it-'+key), arr=cfg.cardapio[key]; host.innerHTML='';
  arr.forEach(function(d,i){
    var el=document.createElement('div'); el.className='item';
    el.innerHTML='<label class="pe__add" style="padding:0;overflow:hidden">'+(d.foto?'<img src="'+esc(d.foto)+'" alt="" style="width:100%;height:100%;object-fit:cover">':'<span>Foto</span>')+'<input type="file" accept="image/*" aria-label="Trocar a foto de '+esc(d.nome||'item')+'"></label>'
      +'<div class="item__f"><div class="field"><label>Nome<input type="text" value="'+esc(d.nome)+'" data-k="nome" maxlength="50" placeholder="Digite o nome"></label></div><div class="field"><label>Preço (opcional)<input type="text" value="'+esc(d.preco||'')+'" data-k="preco" maxlength="20" placeholder="Ex.: R$ 89,00"></label></div><div class="field"><label>Ingredientes (opcional)<textarea data-k="comp" rows="3" placeholder="Um ingrediente por linha">'+esc(CB.comp(d.comp).join('\n'))+'</textarea></label></div></div>'
      +'<button type="button" class="btn btn--sm btn--line" aria-label="Remover '+esc(d.nome||'item')+'">Remover</button>';
    el.querySelector('input[type=file]').addEventListener('change',function(e){files(e.target).then(function(a){if(a[0]){d.foto=a[0];itens(key);save()}})});
    $$('[data-k]',el).forEach(function(inp){inp.addEventListener('input',function(){d[inp.dataset.k]=inp.value;save()})});
    el.querySelector('button').addEventListener('click',function(){arr.splice(i,1);itens(key);save()});
    host.appendChild(el);
  });
}
$$('[data-add]').forEach(function(b){b.addEventListener('click',function(){cfg.cardapio[b.dataset.add].push({nome:'',comp:'',foto:''});itens(b.dataset.add);save();var n=$$('#it-'+b.dataset.add+' input[type=text]');n[n.length-1].focus()})});

/* áreas de reserva: fotos do ambiente e de cada espaço */
function areas(){
  var host=$('#p-areas'); host.innerHTML='';
  cfg.tipos.forEach(function(t){
    var box=document.createElement('div'); box.className='box';
    box.innerHTML='<h2>'+esc(t.id)+'</h2><div class="field"><label>Título<input type="text" value="'+esc(t.titulo)+'" data-k="titulo" maxlength="60"></label></div><div class="field"><label>Descrição<textarea data-k="desc" rows="2">'+esc(t.desc)+'</textarea></label></div><h3>Fotos do ambiente</h3><p class="small">Aparecem na página inicial e na reserva quando o cliente escolhe "'+esc(t.id)+'".</p><div class="ph"></div><h3>Fotos de cada espaço</h3><p class="small">Opcional. Se um espaço não tiver fotos, o site mostra as fotos do ambiente.</p>';
    $$('[data-k]',box).forEach(function(inp){inp.addEventListener('input',function(){t[inp.dataset.k]=inp.value;save()})});
    photos(box.querySelector('.ph'),t.fotos);
    for(var i=1;i<=t.qtd;i++){(function(n){
      if(!cfg.espacos[n])cfg.espacos[n]=[];
      var dt=document.createElement('details'); dt.className='sub'; dt.innerHTML='<summary>'+esc(n)+' ('+cfg.espacos[n].length+' fotos)</summary><div></div>';
      photos(dt.lastChild,cfg.espacos[n]); box.appendChild(dt);
    })(t.id+' '+i)}
    host.appendChild(box);
  });
}

/* agenda */
function eventos(){
  var host=$('#it-ev'); host.innerHTML='';
  cfg.eventos.forEach(function(e,i){
    var el=document.createElement('div'); el.className='item';
    el.innerHTML='<label class="pe__add" style="padding:0;overflow:hidden">'+(e.foto?'<img src="'+esc(e.foto)+'" alt="" style="width:100%;height:100%;object-fit:cover">':'<span>Foto (opcional)</span>')+'<input type="file" accept="image/*" aria-label="Foto do evento"></label>'
      +'<div class="item__f"><div class="field"><label>Nome do evento<input type="text" value="'+esc(e.titulo)+'" data-k="titulo" maxlength="60" placeholder="Ex.: Música ao vivo"></label></div><div class="field"><label>Data<input type="date" value="'+esc(e.data)+'" data-k="data"></label></div><div class="field"><label>Descrição (opcional)<textarea data-k="desc" rows="2" placeholder="Conte o que vai acontecer">'+esc(e.desc)+'</textarea></label></div></div>'
      +'<button type="button" class="btn btn--sm btn--line">Remover</button>';
    el.querySelector('input[type=file]').addEventListener('change',function(ev){files(ev.target).then(function(a){if(a[0]){e.foto=a[0];eventos();save()}})});
    $$('[data-k]',el).forEach(function(inp){inp.addEventListener('input',function(){e[inp.dataset.k]=inp.value;save()})});
    el.querySelector('button').addEventListener('click',function(){cfg.eventos.splice(i,1);eventos();save()});
    host.appendChild(el);
  });
}
$('#ev-add').addEventListener('click',function(){cfg.eventos.push({titulo:'',data:'',desc:'',foto:''});eventos();save()});
/* espaços ocupados */
function bloqueios(){
  var sel=$('#bl-esp'); sel.innerHTML=''; cfg.tipos.forEach(function(t){for(var i=1;i<=t.qtd;i++)sel.add(new Option(t.id+' '+i,t.id+' '+i))});
  var ul=$('#bl-list'); ul.innerHTML='';
  cfg.bloqueios.sort(function(a,b){return a.data<b.data?-1:1}).forEach(function(b,i){
    var li=document.createElement('li'); li.className='row note'; li.innerHTML='<b>'+esc(b.esp)+'</b> <span>ocupado em '+esc(CB.br(b.data))+'</span> <button type="button" class="link">Liberar</button>';
    li.querySelector('button').addEventListener('click',function(){cfg.bloqueios.splice(i,1);bloqueios();save()}); ul.appendChild(li);
  });
  if(!cfg.bloqueios.length)ul.innerHTML='<li class="small">Nenhum espaço marcado como ocupado.</li>';
}
$('#bl-add').addEventListener('click',function(){
  var e=$('#bl-esp').value, d=$('#bl-data').value; if(!e||!d)return;
  if(!cfg.bloqueios.some(function(b){return b.esp===e&&b.data===d}))cfg.bloqueios.push({esp:e,data:d});
  bloqueios(); save();
});
$$('input[name=avon]').forEach(function(r){r.addEventListener('change',function(){cfg.aviso.on=r.value==='1';save()})});
$('#a-aviso').addEventListener('input',function(e){cfg.aviso.texto=e.target.value.trim();save()});

function fill(){
  eventos(); bloqueios(); $$('input[name=avon]').forEach(function(r){r.checked=(r.value==='1')===cfg.aviso.on}); $('#a-aviso').value=cfg.aviso.texto;
  $('#a-nome').value=cfg.nome; $('#a-faixa').value=cfg.faixa.join('\n');
  photos($('#pe-hero'),cfg.hero,{max:3}); areas(); itens('coz'); itens('dri'); photos($('#pe-gal'),cfg.galeria);
}
$('#a-nome').addEventListener('input',function(e){cfg.nome=e.target.value.trim()||'Cumbuco Beach';save()});
$('#a-faixa').addEventListener('input',function(e){cfg.faixa=e.target.value.split('\n').map(function(x){return x.trim()}).filter(Boolean);save()});
/* Instagram automático: confere se o robô já guardou fotos no site */
(function(){
  var el=$('#ig-estado'), nao='Ainda não está ligado. A faixa está mostrando as fotos enviadas por você.';
  if(!el||!window.fetch)return;
  fetch('insta.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('sem lista');return r.json()}).then(function(j){
    var n=(j&&j.fotos||[]).length, d=j&&j.atualizado?new Date(j.atualizado):null, quando='';
    if(!n){el.textContent=nao;return}
    if(d&&!isNaN(d))quando=', atualizadas em '+d.toLocaleDateString('pt-BR')+' às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
    el.textContent='Está ligado: a faixa mostra '+n+' fotos do Instagram'+quando+'.'; el.classList.add('ok');
  }).catch(function(){el.textContent=nao});
})();

/* abas */
var tabs=$$('.adm__tabs .tab');
tabs.forEach(function(t){t.addEventListener('click',function(){tabs.forEach(function(b){b.setAttribute('aria-selected',b===t)});$$('[data-p]').forEach(function(p){p.hidden=p.dataset.p!==t.dataset.t});if(t.dataset.t==='areas')areas();
  var u=t.dataset.t==='usuarios';$$('#pn-abas [data-aba]').forEach(function(a){if((a.dataset.aba==='usuarios')===u)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
  if(u){if(location.hash!=='#usuarios')history.replaceState(null,'','#usuarios');document.dispatchEvent(new Event('cb-usuarios'))}else if(location.hash==='#usuarios')history.replaceState(null,'',location.pathname)})});
function pelaBarra(){var n=location.hash==='#usuarios'?'usuarios':'geral',t=tabs.filter(function(b){return b.dataset.t===n})[0],at=tabs.filter(function(b){return b.getAttribute('aria-selected')==='true'})[0];if(t&&(n==='usuarios'||(at&&at.dataset.t==='usuarios')))t.click()}
window.addEventListener('hashchange',pelaBarra); $('#pn-abas').addEventListener('click',function(e){var a=e.target.closest('[data-aba]');if(!a)return;e.preventDefault();history.replaceState(null,'',a.dataset.aba==='usuarios'?'#usuarios':location.pathname);pelaBarra()}); if(location.hash==='#usuarios')pelaBarra();

/* cópia */
$('#b-exp').addEventListener('click',function(){
  var a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(cfg)],{type:'application/json'})); a.download='cumbuco-beach-configuracoes.json'; document.body.appendChild(a); a.click(); a.remove();
  $('#b-res').textContent='Arquivo de configurações gerado.';
});
$('#b-imp').addEventListener('change',function(e){
  var f=e.target.files[0]; if(!f)return;
  f.text().then(function(t){cfg=CB.merge(JSON.parse(t));fill();save();$('#b-res').textContent='Configurações importadas.'}).catch(function(){$('#b-res').textContent='Esse arquivo não é uma cópia válida.'});
  e.target.value='';
});
var armed=false;
$('#b-reset').addEventListener('click',function(e){
  if(!armed){armed=true;e.target.textContent='Confirmar: apagar minhas alterações';return}
  armed=false; e.target.textContent='Voltar ao padrão';
  CB.reset().then(function(){cfg=CB.clone(CB.DEF);fill();return CB.save(cfg)}).then(function(){$('#b-res').textContent='O site voltou ao conteúdo padrão.'},function(e){$('#b-res').textContent='Voltou ao padrão neste aparelho, mas não consegui publicar no site. '+((e&&e.message)||'')});
});

CB.load().then(function(c){cfg=c;fill()});
})();
