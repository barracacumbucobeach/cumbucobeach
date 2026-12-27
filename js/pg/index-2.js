(function(){
var $=CB.$,$$=CB.$$,esc=CB.esc,reduce=CB.reduce,HORAS=CB.HORAS,T=CB.T;

/* topo: data padrão, aviso ao vivo, frase que muda */
var P0=CB.partes(), qd=$('#q-data'); qd.min=P0.iso; qd.value=CB.defIso();
function live(){
  var t=CB.partes().t, rs;
  if(t<540) rs=T('Abrimos hoje às 9h. Reservas até 14h30.');
  else if(t<870) rs='<b>'+T('Reservas de hoje abertas:')+'</b> '+T('faltam')+' '+CB.dur(870-t)+' '+T('para o último horário.');
  else rs=T('As reservas de hoje já encerraram.')+' <b>'+T('Guarde o seu lugar para amanhã.')+'</b>';
  $('#live').innerHTML='<span>'+rs+'</span>';
}
live(); setInterval(live,30000);
var u=CB.ultima();
if(u&&u.nome){var w=document.createElement('div');w.className='welcome';w.innerHTML='<span>'+T('Que bom te ver de novo,')+' <b>'+esc(u.nome.split(' ')[0])+'</b>.</span> <a class="link" href="reservar.html?repetir=1">'+T('Repetir minha última reserva')+'</a>';$('#live').after(w)}
var rotEl=$('#rot'), frases=['um coco gelado.','uma peixada de frente pro mar.','pé na areia.','música e boa companhia.','uma gelada com a turma.','camarão crocante e brisa.','uma caipirinha bem gelada.'].map(T), ri=0; rotEl.textContent=frases[0];
/* cada frase tem um tamanho: a linha guarda a altura da maior, para o formulário logo abaixo não subir e descer a cada troca */
var rotP=rotEl.parentNode, rotW=0;
function rotAltura(){
  if(innerWidth===rotW)return; rotW=innerWidth;
  var t=rotEl.textContent, m=0; rotP.style.minHeight='';
  frases.forEach(function(f){rotEl.textContent=f;m=Math.max(m,rotP.offsetHeight)});
  rotEl.textContent=t; rotP.style.minHeight=m+'px';
}
rotAltura(); addEventListener('resize',rotAltura);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){rotW=0;rotAltura()});
if(!reduce&&rotEl.animate){setInterval(function(){
  ri=(ri+1)%frases.length;
  var out=rotEl.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-40%)'}],{duration:240,easing:'ease-in',fill:'forwards'});
  out.onfinish=function(){rotEl.textContent=frases[ri];rotEl.animate([{opacity:0,transform:'translateY(40%)'},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.16,1,.3,1)',fill:'forwards'})};
},3400)}
var mos=$('#mosaic');
if(!reduce&&matchMedia('(pointer:fine)').matches){$('.hero').addEventListener('pointermove',function(e){mos.style.setProperty('--mx',((e.clientX/innerWidth)-.5).toFixed(3));mos.style.setProperty('--my',((e.clientY/innerHeight)-.5).toFixed(3))})}

/* mapa: acompanha o mouse */
var map=$('.map');
if(!reduce&&matchMedia('(pointer:fine)').matches){
  map.addEventListener('pointermove',function(e){var r=map.getBoundingClientRect();map.classList.add('live');map.style.setProperty('--rz',(((e.clientX-r.left)/r.width-.5)*-22).toFixed(1));map.style.setProperty('--rx',(((e.clientY-r.top)/r.height-.5)*-12).toFixed(1))});
  map.addEventListener('pointerleave',function(){map.classList.remove('live')});
}

/* botão flutuante */
var fab=$('#fab'), fin=$('#final');
addEventListener('scroll',function(){var b=fin.getBoundingClientRect();fab.classList.toggle('on',scrollY>innerHeight*.7&&!(b.top<innerHeight*.9))},{passive:true});

/* monte o seu dia */
var COMER={peixe:{l:'Peixe',o:['Peixada','Peixe à delícia','Peixe frito com fritas']},camarao:{l:'Camarão',o:['Camarão crocante','Peixe com camarão']},carne:{l:'Carne',o:['Carne com farofa']},petiscos:{l:'Petiscos',o:['Porção de bolinhos','Camarão crocante']}};
var BEBER={cerveja:{l:'Cerveja gelada',o:['Skol','Brahma','Budweiser','Petra','Original']},gin:{l:'Gin e drinks',o:['Gin tônica','Drink tropical']},caipirinha:{l:'Caipirinha',o:['Caipirinha de limão']},coco:{l:'Água de coco',o:['Água de coco gelada']}};
var CENAS=[
  {t:'De manhã, a praia é toda sua',p:'Chegue cedo, escolha o melhor lugar e comece o dia sem pressa.'},
  {t:'Chegou a hora da gelada',p:'Bebida no ponto, petisco na mesa e a música esquentando o dia.'},
  {t:'Almoço de frente pro mar',p:'Prato bonito, mar bonito e tempo de sobra para aproveitar.'},
  {t:'A tarde pede um brinde',p:'Último horário de reserva às 14h30. Dá tempo de brindar e ficar até as 17h.'}
];
var rg=$('#hora'), tk=$$('#ticks span'), sim=$$('#stack img');
function sel(n){return ($('input[name='+n+']:checked')||{}).value}
function plano(){
  var h=+rg.value, hs=HORAS[h], c=COMER[sel('comer')], b=BEBER[sel('beber')], ce=CENAS[h<=1?0:h===2?1:h<=4?2:3];
  $('#hora-t').innerHTML=hs+'<small>'+T('chegando')+'</small>'; rg.setAttribute('aria-valuetext',hs);
  tk.forEach(function(t,i){t.classList.toggle('on',i===h)});
  $('#sc-t').textContent=T(ce.t); $('#sc-p').textContent=T(ce.p);
  sim.forEach(function(im){im.classList.toggle('on',im.dataset.c===sel('comer'))});
  $('#stack-cap').textContent=T(c.o[h%c.o.length])+' '+T('com')+' '+T(b.o[h%b.o.length]);
  $('#picks').innerHTML='<span><b>'+T('Pra pedir quando chegar:')+'</b> '+c.o.map(T).join(', ')+'</span><span><b>'+T('Pra brindar:')+'</b> '+b.o.map(T).join(', ')+'</span>';
  $('#plan-go').href='reservar.html?hor='+encodeURIComponent(hs);
}
rg.addEventListener('input',plano); $$('.plan input[type=radio]').forEach(function(r){r.addEventListener('change',plano)}); plano();

/* ampliar fotos */
var lb=$('#lb'), lbi=$('#lb-img'), cur=0, list=[];
function open(i){cur=(i+list.length)%list.length;lbi.src=list[cur].src;lbi.alt=list[cur].alt||'';lbi.style.animation='none';void lbi.offsetWidth;lbi.style.animation=''}
function show(arr,i){list=arr;open(i);if(!lb.open)lb.showModal()}
$('.lb .x').addEventListener('click',function(){lb.close()});
$('.lb .p').addEventListener('click',function(){open(cur-1)});
$('.lb .n').addEventListener('click',function(){open(cur+1)});
lb.addEventListener('click',function(e){if(e.target===lb||e.target.classList.contains('lb__in'))lb.close()});
lb.addEventListener('keydown',function(e){if(e.key==='ArrowLeft')open(cur-1);if(e.key==='ArrowRight')open(cur+1)});
var dm=$('#dm');
$('.dm__x').addEventListener('click',function(){dm.close()});
dm.addEventListener('click',function(e){if(e.target===dm)dm.close()});

/* abas do cardápio */
var tabs=$$('.tab');
function showTab(t){tabs.forEach(function(b){var on=b===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;var p=$('#'+b.getAttribute('aria-controls'));p.hidden=!on;if(on){p.classList.remove('swap');void p.offsetWidth;p.classList.add('swap')}})}
tabs.forEach(function(t,i){t.addEventListener('click',function(){showTab(t)});t.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){var n=tabs[(i+1)%tabs.length];showTab(n);n.focus()}})});

/* galeria que corre */
var strip=$('#strip'), track=$('#track'), gp=$('#gpause');
gp.addEventListener('click',function(){var p=strip.classList.toggle('paused');gp.setAttribute('aria-pressed',p);gp.textContent=T(p?'Tocar':'Pausar')});
if(reduce)gp.hidden=true;
/* monta a faixa. doInstagram: fotos guardadas pelo robô; se uma falhar, o quadrinho sai, e se todas falharem chama semFotos */
function faixaFotos(items,doInstagram,semFotos){
  track.innerHTML='';
  var fotos=items.map(function(x,k){return {src:x.src,alt:x.alt||('Foto '+(k+1)+(doInstagram?' do Instagram da barraca':' da barraca'))}});
  var mk=function(it,i,clone){
    var el=document.createElement('button'); el.className='tile'; el.type='button'; el.setAttribute('data-k',i);
    el.setAttribute('aria-label','Ampliar foto '+(i+1));
    el.addEventListener('click',function(){var k=fotos.map(function(f){return f.src}).indexOf(it.src);if(k>=0)show(fotos,k)});
    if(clone){el.setAttribute('aria-hidden','true');el.tabIndex=-1}
    var im=new Image();
    if(doInstagram){
      im.setAttribute('data-sem-reserva','');
      im.onerror=function(){
        [].slice.call(track.querySelectorAll('.tile[data-k="'+i+'"]')).forEach(function(t){t.remove()});
        fotos=fotos.filter(function(f){return f.src!==it.src});
        if(!fotos.length&&semFotos)semFotos();
      };
    }
    im.alt='';im.loading='lazy';im.decoding='async';im.src=it.src;el.appendChild(im);track.appendChild(el);
  };
  items.forEach(function(it,i){mk(it,i,false)});
  var corre=!reduce&&items.length>3;
  if(corre)items.forEach(function(it,i){mk(it,i,true)});
  track.style.animation=corre?'':'none';
  track.style.animationDuration=corre?Math.max(24,Math.round(items.length*5.7))+'s':'';
}
/* Instagram automático (opcional): fotos que o robô do GitHub guarda dentro do próprio site, em insta.json e img/insta.
   Enquanto ele não estiver ligado, essa lista vem vazia e a faixa fica com as fotos do site. */
function fotosInstagram(){
  return fetch('insta.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('sem lista');return r.json()}).then(function(j){
    var i=(j&&j.fotos||[]).filter(function(f){return f&&typeof f.arquivo==='string'&&/^img\/insta\/[A-Za-z0-9_-]+\.(webp|jpg|png)$/.test(f.arquivo)})
      .map(function(f){return {src:f.arquivo,alt:String(f.legenda||'')}});
    if(!i.length)throw new Error('vazia'); return i;
  });
}

CB.load().then(function(cfg){
  /* topo */
  cfg.hero.slice(0,3).forEach(function(s,i){var im=$('#h'+i);if(im&&s)im.src=s});
  /* faixa que passa */
  var ws=cfg.faixa.slice(); while(ws.length&&ws.length<14)ws=ws.concat(cfg.faixa);
  var ul='<ul>'+ws.map(function(w){return '<li>'+esc(w)+'</li>'}).join('')+'</ul>';
  $('#marq').innerHTML=ul+ul.replace('<ul>','<ul aria-hidden="true">');
  var ul2='<ul>'+ws.slice().reverse().map(function(w){return '<li>'+esc(w)+'</li>'}).join('')+'</ul>'; $('#marq2').innerHTML=ul2+ul2;
  /* ambientes */
  var sp=$('#spaces');
  cfg.tipos.forEach(function(t,i){
    var a=document.createElement('article'); a.className='card rv'; a.style.setProperty('--d',(i*90)+'ms');
    a.innerHTML='<div class="card__img"></div><div class="card__body"><h3>'+esc(T(t.titulo))+'</h3><p class="small">'+esc(T(t.id))+' 1 '+T('a')+' '+esc(T(t.id))+' '+t.qtd+'</p><p>'+esc(T(t.desc))+'</p><a class="btn btn--teal btn--sm" href="reservar.html?amb='+encodeURIComponent(t.id)+'">'+T('Reservar '+(t.id==='Área'?'uma área':t.id==='Tenda'?'uma tenda':'este salão'))+'</a></div>';
    CB.slider(a.firstChild,t.fotos,'Fotos: '+t.titulo); sp.appendChild(a);
  });
  /* cardápio */
  [['coz','#p-coz'],['dri','#p-dri']].forEach(function(g){
    var host=$(g[1]);
    cfg.cardapio[g[0]].forEach(function(d,i){
      var parts=CB.comp(d.comp).map(T), nome=T(d.nome), a=document.createElement('article'); a.className='card dish'; a.style.setProperty('--i',i);
      a.innerHTML='<button class="card__img" type="button" aria-label="Ver o que vai em: '+esc(d.nome)+'"><img src="'+esc(d.foto||CB.SEMFOTO)+'" alt="'+esc(d.nome)+'" loading="lazy"></button><div class="dish__body"><h3>'+esc(nome)+'</h3>'+(d.preco?'<p class="price">'+esc(d.preco)+'</p>':'')+'<p>'+(parts.length?esc(parts.slice(0,4).join(', '))+(parts.length>4?' '+T('e mais'):''):'')+'</p><span class="small">'+T('Toque na foto para ver')+'</span></div>';
      a.firstChild.addEventListener('click',function(){
        $('#dm-img').src=d.foto||CB.SEMFOTO; $('#dm-img').alt=d.nome; $('#dm-nome').textContent=nome; $('#dm-preco').textContent=d.preco||''; $('#dm-preco').hidden=!d.preco;
        $('#dm-comp').innerHTML=parts.length?'<p class="dm__lab">'+T('O que vai')+'</p><ul class="dm__list">'+parts.map(function(p){return '<li>'+esc(p)+'</li>'}).join('')+'</ul>':'';
            dm.showModal();
      });
      host.appendChild(a);
    });
  });
  /* aviso do dia e agenda */
  if(cfg.aviso.on&&cfg.aviso.texto){var av=$('#aviso');av.textContent=cfg.aviso.texto;av.hidden=false}
  var hoje=CB.partes().iso, evs=(cfg.eventos||[]).filter(function(e){return e.titulo&&e.data&&e.data>=hoje}).sort(function(a,b){return a.data<b.data?-1:1});
  if(evs.length){
    $('#agenda').hidden=false;
    evs.forEach(function(e,i){
      var dt=new Date(e.data+'T12:00:00'), a=document.createElement('article'); a.className='ev rv'; a.style.setProperty('--d',(i*90)+'ms');
      a.innerHTML=(e.foto?'<div class="ev__img"><img src="'+esc(e.foto)+'" alt="" loading="lazy"></div>':'')+'<div class="ev__in"><div class="ev__date" data-noi18n><b>'+dt.getDate()+'</b><span>'+esc(dt.toLocaleDateString(CB.loc,{month:'short'}).replace('.',''))+'</span></div><div class="ev__t"><p class="small" data-noi18n>'+esc(dt.toLocaleDateString(CB.loc,{weekday:'long'}))+'</p><h3>'+esc(e.titulo)+'</h3>'+(e.desc?'<p>'+esc(e.desc)+'</p>':'')+'<a class="btn btn--sm btn--teal" href="reservar.html?data='+e.data+'">'+T('Reservar para esse dia')+'</a></div></div>';
      $('#evs').appendChild(a);
    });
  }
  /* faixa "Quem vem, volta": fotos do site; com o Instagram automático ligado, entram as publicações mais recentes */
  var doSite=cfg.galeria.map(function(s){return {src:s}});
  faixaFotos(doSite);
  if(cfg.insta.on)fotosInstagram().then(function(itens){faixaFotos(itens,true,function(){faixaFotos(doSite)})}).catch(function(){});
  /* chamada do cardápio: as partes do cardápio viram atalhos, e cada uma abre o cardápio direto nela.
     As partes e a contagem vêm do próprio cardápio (js/dados.js), então acompanham qualquer mudança nele. */
  (function(){
    var C=window.CARDAPIO, box=$('#mpartes'), dica=$('#mdica'), total=0, vez=0;
    /* nomes curtos, os mesmos da página do cardápio. \u00A0 mantém "do mar" e "600 ml" juntos; \u00AD só aparece se a palavra precisar quebrar */
    var N={pt:{entradas:'Entradas',peixes:'Peixes',frutos:'Frutos do\u00A0mar',carnes:'Carnes',kids:'Kids',guarnicoes:'Guarni\u00ADções',bebidas:'Bebidas',drinks:'Drinks',longneck:'Long neck',cervejas:'Cervejas 600\u00A0ml',whiskies:'Whiskies'},
           en:{entradas:'Starters',peixes:'Fish',frutos:'Seafood',carnes:'Meat',kids:'Kids',guarnicoes:'Sides',bebidas:'Drinks',drinks:'Cocktails',longneck:'Long neck',cervejas:'Beers 600\u00A0ml',whiskies:'Whiskies'},
           es:{entradas:'Entradas',peixes:'Pescados',frutos:'Mariscos',carnes:'Carnes',kids:'Kids',guarnicoes:'Guarni\u00ADciones',bebidas:'Bebidas',drinks:'Tragos',longneck:'Long neck',cervejas:'Cervezas 600\u00A0ml',whiskies:'Whiskies'}};
    if(!C||!C.cats||!C.cats.length||!box)return;
    C.cats.forEach(function(c,i){
      total+=(c.itens||[]).length;
      var a=document.createElement('a'), im=new Image(), s=document.createElement('span');
      a.className='parte'; a.href='cardapio.html#'+encodeURIComponent(c.id); a.style.setProperty('--i',i);
      im.alt=''; im.decoding='async'; im.setAttribute('data-sem-reserva',''); im.setAttribute('data-src','img/ic-'+c.id+'.png'); im.onerror=function(){im.remove()};
      s.textContent=(N[CB.lang]||N.pt)[c.id]||c.nome;
      a.appendChild(im); a.appendChild(s); box.appendChild(a);
    });
    box.hidden=false; if(dica)dica.hidden=false;
    if(total)$('#mtotal').textContent=total;
    /* os desenhos só são buscados quando a chamada está chegando na tela */
    function desenhos(){[].forEach.call(box.querySelectorAll('img[data-src]'),function(im){im.src=im.getAttribute('data-src');im.removeAttribute('data-src')})}
    if('IntersectionObserver' in window){var io=new IntersectionObserver(function(es){if(es.some(function(e){return e.isIntersecting})){io.disconnect();desenhos()}},{rootMargin:'900px 0px'});io.observe(box)}
    else desenhos();
    /* no celular a fileira rola de lado: a borda esmaece só do lado em que ainda há partes para ver */
    function bordas(){vez=0;var sobra=box.scrollWidth-box.clientWidth, x=box.scrollLeft;box.style.setProperty('--fe',sobra>1&&x>2?'32px':'0px');box.style.setProperty('--fd',sobra>1&&x<sobra-2?'44px':'0px')}
    box.addEventListener('scroll',function(){if(!vez)vez=requestAnimationFrame(bordas)},{passive:true});
    window.addEventListener('resize',bordas); bordas();
  })();
  CB.chrome(cfg);
  if(window.FX)FX.init(cfg);
});
})();
