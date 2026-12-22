/* O peixe da Cumbuco Beach (mascote do site).
   De vez em quando, num canto livre da tela, as ondas e o sol da logo sobem, o peixe salta e mergulha,
   e do espirro da água sobe a plaquinha "Ver cardápio", que é um link.
   Também dá pulinhos na borda de títulos e botões (a borda vira a linha da água): sobem as ondas, o sol nasce atrás delas,
   o peixe salta e, quando ele mergulha, a plaquinha sobe do espirro ali mesmo e fica uns segundos.
   Salta também por cima do "O seu paraíso no Cumbuco".
   No celular, também salta da barra de baixo: as ondas e o sol aparecem em cima dela, o peixe sai do "Guardar minha mesa",
   mergulha no "Ver cardápio" e a plaquinha sobe logo acima da barra por uns 3 segundos.
   Ele sempre sai da água de cabeça para cima e mergulha de cabeça para baixo.
   Só aparece onde não cobre textos nem fotos. O "x" fecha o peixe até o fim da visita.
   Quem pede menos movimento no aparelho vê só o sol, as ondas e a plaquinha, parados, num canto livre. */
(function(){
  'use strict';
  if(window.__px||!window.HTMLCanvasElement||!window.requestAnimationFrame)return; window.__px=1;
  try{if(sessionStorage.getItem('px_fechado')==='1')return}catch(e){}

  var CB=window.CB||{}, T=CB.T||function(s){return s};
  var calmo=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  var DIR='img/peixe/', IM={}, faltam=4;
  [['peixe','peixe.webp'],['ondas','ondas.png'],['disco','sol-disco.png'],['raios','sol-raios.png']].forEach(function(p){
    var i=new Image(); i.decoding='async'; i.onload=function(){if(--faltam===0)comeca()}; i.src=DIR+p[1]; IM[p[0]]=i;
  });

  /* ===== a cena desenhada (unidades da logo original: 1003 x 776) ===== */
  var POS={disco:[358,132],raios:[227,0],ondas:[137,288]}, SOL=[493,267];
  var BOX=[90,-190,950,575], AGUA=322, MERGULHO=493, COMP=260;   /* COMP: comprimento do peixe na cena */

  var cl=function(x,a,b){return Math.max(a,Math.min(b,x))};
  var fase=function(t,a,b){return cl((t-a)/(b-a),0,1)};
  var sai=function(x){return 1-Math.pow(1-x,3)};
  var entra=function(x){return x*x*x};
  var mola=function(x){var c=1.70158*1.4,c3=c+1;return 1+c3*Math.pow(x-1,3)+c*Math.pow(x-1,2)};

  /* o corpo do peixe: a coluna dobra e a onda corre da cabeça ao rabo */
  function desenhaPeixe(ctx,p,t){
    var P=IM.peixe, pw=P.naturalWidth, ph=P.naturalHeight, esc=p.comp/pw;
    function curva(x){
      var c=(x-pw*.55)/(pw*.55), r=Math.max(0,1-x/pw), env=.12+.88*Math.pow(r,1.7);
      return p.arco*c*c+p.onda*env*Math.sin(2*Math.PI*p.freq*t+r*5.2);
    }
    ctx.save();
    if(p.agua!=null){ctx.beginPath();ctx.rect(-1e4,-1e4,2e4,1e4+p.agua);ctx.clip()}
    ctx.translate(p.x,p.y); ctx.rotate(p.ang); ctx.scale(esc*(p.vira||1),esc);
    var passo=8, c0=curva(pw*.55);
    for(var x=0;x<pw;x+=passo){
      var xm=x+passo/2, y=curva(xm)-c0, a=Math.atan2(curva(xm+6)-curva(xm-6),12), lw=Math.min(passo+5,pw-x);
      ctx.save(); ctx.translate(xm-pw/2,y); ctx.rotate(a); ctx.drawImage(P,x,0,lw,ph,-passo/2,-ph/2,lw,ph); ctx.restore();
    }
    ctx.restore();
  }
  /* um salto: sai da água em x0, faz o arco de altura h e mergulha em x1 (u vai de 0 a 1) */
  function salto(u,x0,x1,yAgua,h,comp,afunda){
    /* sai da água de cabeça para cima e mergulha de cabeça para baixo: perto da água ele anda pouco para o lado,
       então sobe e desce quase em pé (uns 73 graus), em qualquer direção do pulo */
    var DX=x1-x0, m=cl(1-Math.PI*h/(Math.abs(DX)*3.27),0,.6), w=u*(1-m)+m*(1-Math.cos(u*Math.PI))/2;
    var x=x0+DX*w, y=yAgua+comp*.23-Math.sin(u*Math.PI)*h-u*u*(afunda||0);
    var dx=DX*((1-m)+m*Math.PI/2*Math.sin(u*Math.PI)), dy=-Math.cos(u*Math.PI)*Math.PI*h-2*u*(afunda||0), vira=DX<0?-1:1;
    var saida=1-fase(u,0,.32), entrada=fase(u,.62,1), k=comp/COMP;
    return {x:x,y:y,ang:Math.atan2(dy,Math.abs(dx))*vira,vira:vira,comp:comp,agua:null,
      onda:(46*saida*saida+30*entrada+9)*1.15/k*k, freq:3.4-1.2*Math.sin(u*Math.PI), arco:(Math.sin(u*Math.PI)*70-entrada*30)*.77};
  }
  /* espirro de água: gotas e uma coroa de espuma na linha da água */
  function espirro(ctx,g,x,y,forca,claro){
    if(!(g>0&&g<1))return;
    var i, cores=claro?['#FFFFFF','#BFE9EE','#FFFFFF','#9ED8DE']:['#FFFFFF','#008292','#9ED8DE','#FFFFFF'];
    ctx.save();
    for(i=0;i<9;i++){
      var v=(560+(i%3)*90)*forca, tt=g*1.15, xx=x+(i-4)*21*tt*forca, yy=y-14*forca-v*tt+640*forca*tt*tt, r=(20-(i%3)*4)*(1-g*.6)*forca;
      if(yy>y)continue;
      ctx.globalAlpha=Math.min(1,(1-g)*1.8); ctx.fillStyle=i%2?cores[3]:cores[0];
      ctx.beginPath(); ctx.arc(xx,yy,Math.max(.5,r),0,7); ctx.fill(); ctx.strokeStyle='#008292'; ctx.lineWidth=3*forca; ctx.stroke();
    }
    for(i=0;i<22;i++){
      var ang=-Math.PI/2+(i/21-.5)*2.1, v2=(380+((i*37)%7)*45)*forca, t2=g*1.15;
      var x2=x+Math.cos(ang)*v2*t2, y2=y-14*forca+Math.sin(ang)*v2*t2+520*forca*t2*t2, r2=(16-(i%4)*2.6)*(1-g*.5)*forca;
      ctx.globalAlpha=Math.min(1,(1-g)*1.7); ctx.fillStyle=cores[i%4];
      ctx.beginPath(); ctx.arc(x2,y2,Math.max(.5,r2),0,7); ctx.fill();
      if(i%4===0){ctx.strokeStyle='#008292';ctx.lineWidth=3*forca;ctx.stroke()}
    }
    ctx.globalAlpha=(1-g)*.9; ctx.strokeStyle='#FFFFFF'; ctx.lineWidth=(7*(1-g)+2)*forca;
    ctx.beginPath(); ctx.ellipse(x,y+2*forca,(40+g*150)*forca,(10+g*26)*forca,0,Math.PI,2*Math.PI); ctx.stroke();
    ctx.restore();
  }
  /* ondas da logo, ondulando; e = escala, (x,y) = canto de cima à esquerda */
  function desenhaOndas(ctx,x,y,larg,t,alfa){
    var O=IM.ondas, ow=O.naturalWidth, oh=O.naturalHeight, e=larg/ow, passo=4;
    ctx.save(); if(alfa!=null)ctx.globalAlpha=alfa;
    for(var i=0;i<ow;i+=passo){
      var dy=5*Math.sin(i*.017-t*2.3)+2*Math.sin(i*.05+t*1.3), lw=Math.min(passo+2,ow-i);
      ctx.drawImage(O,i,0,lw,oh,x+i*e,y+dy*e,lw*e,oh*e);
    }
    ctx.restore();
  }

  /* o sol da logo atrás de uma faixa de ondas: ax é o meio do sol, wTop o alto das ondas já em pé, e a escala das ondas,
     fS o tamanho do sol em relação à logo, yLinha a linha da água (abaixo dela o sol não aparece), solY quanto ele ainda está afundado */
  function solAtras(ctx,ax,wTop,e,fS,yLinha,solY,raios,t){
    var k=e*fS, ay=wTop+(SOL[1]-POS.ondas[1])*k+solY;
    ctx.save(); ctx.beginPath(); ctx.rect(-1e4,-1e4,2e4,yLinha+1e4); ctx.clip();
    if(raios>0){ctx.save();ctx.globalAlpha=raios;ctx.translate(ax,ay);ctx.rotate(Math.sin(t*.9)*.045);var sc=k*(.75+.25*raios);ctx.scale(sc,sc);
      ctx.drawImage(IM.raios,POS.raios[0]-SOL[0],POS.raios[1]-SOL[1]);ctx.restore()}
    ctx.translate(ax,ay); ctx.scale(k,k); ctx.drawImage(IM.disco,POS.disco[0]-SOL[0],POS.disco[1]-SOL[1]);
    ctx.restore();
  }
  /* a caixa que o sol ocupa (para conferir se o espaço está livre) */
  function caixaSol(ax,wTop,e,fS){var k=e*fS;return {l:ax-266*k,r:ax+266*k,t:wTop-288*k,b:wTop}}
  var SOLX=SOL[0]-POS.ondas[0];

  /* ===== estilos ===== */
  var css=document.createElement('style');
  css.textContent=
    '.px{position:fixed;bottom:var(--px-chao,calc(10px + env(safe-area-inset-bottom)));z-index:70;width:var(--px-w,300px);pointer-events:none;transition:opacity .25s ease,transform .3s ease}'+
    '.px[data-lado=esquerda]{left:4px}.px[data-lado=direita]{right:4px}'+
    '.px.px-fora{opacity:0;transform:translateY(40px);visibility:hidden}'+
    '.px canvas{display:block;width:100%;height:auto}'+
    '.px-placa{position:absolute;left:0;top:0;display:flex;align-items:center;gap:.4em;padding:.45em .85em .45em .6em;border-radius:14px;background:#FFFBF0;border:3px solid #17434B;color:#17434B;font:600 var(--px-fs,16px)/1.1 Fredoka,Nunito,"Trebuchet MS",system-ui,sans-serif;text-decoration:none;white-space:nowrap;box-shadow:0 6px 14px rgba(23,67,75,.25);pointer-events:auto;transform-origin:50% 100%;visibility:hidden;-webkit-tap-highlight-color:transparent}'+
    '.px-placa img{width:1.75em;height:auto;flex:none}'+
    '.px-placa:hover{background:#fff}.px-placa:focus-visible{outline:3px solid #C4401F;outline-offset:3px}'+
    '.px-x{position:absolute;top:0;right:4px;width:30px;height:30px;padding:0;border-radius:50%;background:#FFFBF0;border:2px solid #17434B;color:#17434B;display:grid;place-items:center;cursor:pointer;pointer-events:auto;opacity:0;visibility:hidden;transition:opacity .3s}'+
    '.px-x::before{content:"";position:absolute;inset:-8px;border-radius:50%}'+
    '.px-x svg{width:12px;height:12px}.px-x:focus-visible{outline:3px solid #C4401F;outline-offset:2px}'+
    '.px.com-x .px-x{opacity:1;visibility:visible}'+
    '.px-pulo{position:absolute;left:0;top:0;z-index:40;pointer-events:none}'+
    '.px-solta{z-index:41;--px-fs:15px}.px-solta.fixa{position:fixed;z-index:62}'+
    '@media (max-width:992px){.px{--px-w:250px;--px-fs:15px}.px-solta{--px-fs:14px}}@media (max-width:400px){.px{--px-w:220px;--px-fs:14px}}'+
    '@media print{.px,.px-pulo{display:none}}';
  document.head.appendChild(css);

  /* ===== a caixa do canto (cena completa) ===== */
  var cx=document.createElement('div'); cx.className='px px-fora'; cx.setAttribute('data-lado','direita');
  cx.innerHTML='<canvas aria-hidden="true"></canvas><a class="px-placa" href="cardapio.html"><img src="'+DIR+'sol-mini.png" alt=""><span></span></a>'+
    '<button class="px-x" type="button"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>';
  var cv=cx.querySelector('canvas'), placa=cx.querySelector('.px-placa'), plTxt=placa.querySelector('span'), bx=cx.querySelector('.px-x');
  bx.setAttribute('aria-label',T('Fechar o peixe')); bx.title=T('Fechar o peixe');

  var fechado=false, ocupado=false, tok=0, raf=0;
  function ok(t){return !fechado&&t===tok}

  /* ===== espaço livre: só aparece onde não cobre textos nem fotos ===== */
  var obsCache=null, obsT=0;
  function meu(el){return cx.contains(el)||(el.classList&&el.classList.contains('px-pulo'))}
  function obstaculos(){
    var agora=Date.now(); if(obsCache&&agora-obsT<200)return obsCache;
    var vh=innerHeight, vw=innerWidth, out=[], rg=document.createRange(), vis=new Map(), n;
    function add(r,el){if(r.width<2||r.height<2||r.bottom<-40||r.top>vh+40||r.right<0||r.left>vw)return;out.push({l:r.left,t:r.top,r:r.right,b:r.bottom,el:el})}
    var tw=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
    while((n=tw.nextNode())){
      if(!/\S/.test(n.nodeValue))continue; var p=n.parentElement;
      if(!p||meu(p)||cx.contains(p)||/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(p.tagName))continue;
      var v=vis.get(p); if(v===undefined){var pr=p.getBoundingClientRect();v=pr.width>0&&pr.bottom>-40&&pr.top<vh+40&&visivel(p);vis.set(p,v)}
      if(!v)continue; rg.selectNodeContents(n); var rs=rg.getClientRects(); for(var i=0;i<rs.length;i++)add(rs[i],p);
    }
    [].forEach.call(document.querySelectorAll('img,video,iframe,canvas,input,select,textarea,button,.btn'),function(el){
      if(meu(el)||cx.contains(el))return; if(el.tagName==='IMG'&&!el.getAttribute('src'))return; var r=el.getBoundingClientRect(); if(el.tagName==='IMG'&&(r.width<40||r.height<40))return; if(r.width>0&&!visivel(el))return; add(r,el)});
    obsCache=out; obsT=agora; return out;
  }
  /* está mesmo à vista (sem opacidade zero ou escondido por um pai)? */
  function visivel(el){if(el.checkVisibility)return el.checkVisibility({opacityProperty:true,visibilityProperty:true});return getComputedStyle(el).visibility!=='hidden'}
  function livre(R,ign){
    var o=obstaculos();
    for(var i=0;i<o.length;i++){var q=o[i]; if(ign&&(ign===q.el||ign.contains(q.el)))continue; if(q.r>R.l&&q.l<R.r&&q.b>R.t&&q.t<R.b)return false}
    return true;
  }
  function navH(){return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav'))||72}
  /* não usa algo que ainda está se mexendo (entrando na tela, por exemplo) */
  function mexendo(el){
    if(!document.getAnimations)return false;
    return document.getAnimations().some(function(a){
      var e=a.effect&&a.effect.target; if(!e||!e.contains||a.playState!=='running')return false;
      var inf=a.effect.getTiming&&a.effect.getTiming().iterations===Infinity;
      return e.contains(el)||(!inf&&el.contains(e));
    });
  }

  /* chão do canto: em cima do botão "Guardar minha mesa" quando ele aparece embaixo */
  var fab=document.getElementById('fab');
  function chaoDe(lado){
    if(fab&&fab.classList.contains('on')&&!fab.classList.contains('hz-on')){
      var cheio=innerWidth<=992, cs=getComputedStyle(fab), hb=Math.max.apply(null,[].map.call(fab.children,function(b){return b.offsetHeight}).concat([0]));
      if(cheio||lado==='direita')return (parseFloat(cs.bottom)||0)+(hb||52)+6;
    }
    return 10;
  }
  function largCanto(){return innerWidth<=400?220:innerWidth<=992?250:300}
  /* a parte da cena que tem desenho (ondas, sol e plaquinha) e o caminho do salto, em px da tela */
  function areas(lado){
    var w=largCanto(), k=w/BOX[2], h=BOX[3]*k, chao=chaoDe(lado), x=lado==='direita'?innerWidth-w-4:4, y=innerHeight-chao-h;
    function R(l,t,r,b){return {l:x+(l-BOX[0])*k,t:y+(t-BOX[1])*k,r:x+(r-BOX[0])*k,b:y+(b-BOX[1])*k}}
    return {cena:R(120,-10,1040,385),salto:R(100,-175,560,0),x:x,y:y,w:w,h:h,k:k,chao:chao};
  }
  function cantoLivre(lado){var A=areas(lado);return A.y>navH()+8&&livre(A.cena)&&(calmo||livre(A.salto))}

  /* a plaquinha é sempre a do cardápio */
  function oferta(){return {txt:'Ver cardápio',href:'cardapio.html',aria:'Abrir cardápio'}}

  /* ===== cena completa no canto ===== */
  function estadoCanto(t,fim){
    var s={};
    s.ondasY=(1-sai(fase(t,0,1)))*150+entra(fase(t,fim+.8,fim+1.7))*150;
    s.solY=(1-sai(fase(t,.2,1.4)))*230+entra(fase(t,fim+.4,fim+1.4))*230;
    s.raios=sai(fase(t,.7,1.7))*(1-fase(t,fim+.4,fim+1));
    var u=calmo?0:fase(t,1.5,2.95);
    if(u>0&&u<1){s.peixe=salto(u,150,MERGULHO,AGUA,330,COMP,40);s.peixe.agua=AGUA}
    s.saida=calmo?0:fase(t,1.5,2.3);
    s.espirro=calmo?0:fase(t,2.66,3.76);
    s.placa=(calmo?1:mola(fase(t,2.82,3.66)))*(1-entra(fase(t,fim,fim+.7)));
    s.espirro2=calmo?0:fase(t,fim+.55,fim+1.3);
    return s;
  }
  function desenhaCanto(t,fim,A){
    var d=Math.min(2,devicePixelRatio||1), W=Math.round(A.w*d), H=Math.round(A.h*d);
    if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    var ctx=cv.getContext('2d'), k=W/BOX[2], s=estadoCanto(t,fim);
    ctx.setTransform(1,0,0,1,0,0); ctx.clearRect(0,0,W,H);
    ctx.setTransform(k,0,0,k,-BOX[0]*k,-BOX[1]*k);
    ctx.save(); ctx.beginPath(); ctx.rect(BOX[0],BOX[1],BOX[2],AGUA-BOX[1]+8); ctx.clip();
    if(s.raios>0){
      ctx.save(); ctx.globalAlpha=s.raios; ctx.translate(SOL[0],SOL[1]+s.solY); ctx.rotate(calmo?0:Math.sin(t*.9)*.045);
      var sc=.75+.25*s.raios; ctx.scale(sc,sc); ctx.drawImage(IM.raios,POS.raios[0]-SOL[0],POS.raios[1]-SOL[1]); ctx.restore();
    }
    ctx.drawImage(IM.disco,POS.disco[0],POS.disco[1]+s.solY);
    ctx.restore();
    /* poste da plaquinha (a plaquinha em si é o link, por cima do desenho) */
    var yPl=AGUA+170-s.placa*250;
    if(s.placa>0){
      ctx.save(); ctx.beginPath(); ctx.rect(BOX[0],BOX[1],BOX[2],AGUA-BOX[1]); ctx.clip();
      ctx.fillStyle='#9A5B2E'; ctx.beginPath(); ctx.roundRect?ctx.roundRect(MERGULHO-10,yPl+20,20,260,10):ctx.rect(MERGULHO-10,yPl+20,20,260); ctx.fill(); ctx.restore();
    }
    if(s.peixe)desenhaPeixe(ctx,s.peixe,t);
    espirro(ctx,s.saida,150,AGUA,.45);
    espirro(ctx,s.espirro,MERGULHO,AGUA,1);
    espirro(ctx,s.espirro2,MERGULHO,AGUA,.55);
    desenhaOndas(ctx,POS.ondas[0],POS.ondas[1]+s.ondasY,IM.ondas.naturalWidth,t);
    /* a plaquinha acompanha a cena e some atrás das ondas quando está baixa */
    if(s.placa>0){
      var kk=A.k, pw=placa.offsetWidth, ph=placa.offsetHeight, px=(MERGULHO-BOX[0])*kk-pw/2, pyBase=(yPl-BOX[1])*kk;
      var py=pyBase-ph*.55, corte=Math.max(0,py+ph-(AGUA-18-BOX[1])*kk), rot=calmo?0:Math.sin(t*1.6)*2.3;
      placa.style.visibility=corte>=ph-1?'hidden':'visible';
      placa.style.transform='translate('+px.toFixed(1)+'px,'+py.toFixed(1)+'px) rotate('+rot.toFixed(2)+'deg)';
      placa.style.clipPath=corte>0?'inset(-12px -12px '+corte.toFixed(1)+'px -12px)':'';
    }else placa.style.visibility='hidden';
    /* o "x" de fechar fica no alto da cena, à direita do sol */
    bx.style.top=((-10-BOX[1])*A.k-4).toFixed(1)+'px';
    return s;
  }
  /* plaquinha que sobe do espirro nos pulinhos e na barra de baixo (fora da cena do canto) */
  function novaPlaca(of,fixa){
    var a=document.createElement('a'); a.className='px-placa px-solta'+(fixa?' fixa':''); a.href=of.href;
    a.setAttribute('aria-label',T(of.aria)); a.innerHTML='<img src="'+DIR+'sol-mini.png" alt=""><span></span>';
    a.querySelector('span').textContent=T(of.txt); a.style.visibility='hidden'; a._segura=false;
    a.addEventListener('pointerenter',function(){a._segura=true}); a.addEventListener('pointerleave',function(){a._segura=false});
    a.addEventListener('focus',function(){a._segura=true}); a.addEventListener('blur',function(){a._segura=false});
    document.body.appendChild(a); return a;
  }
  /* põe a plaquinha com o meio em x, saindo da linha da água y (coordenadas da tela); ox/oy: rolagem de quando o pulo começou; s: 0 escondida, 1 em pé */
  function posPlaca(a,x,y,s,t,ox,oy){
    if(s<=0){a.style.visibility='hidden';return}
    var pw=a.offsetWidth, ph=a.offsetHeight, top=y+4-(ph+10)*s, corte=Math.max(0,top+ph-y), rot=Math.sin(t*1.6)*2.2;
    var xl=Math.max(6,Math.min(document.documentElement.clientWidth-pw-6,x-pw/2));
    a.style.visibility=corte>=ph-1?'hidden':'visible';
    a.style.transform='translate('+(xl+(ox||0)).toFixed(1)+'px,'+(top+(oy||0)).toFixed(1)+'px) rotate('+rot.toFixed(2)+'deg)';
    a.style.clipPath=corte>0?'inset(-12px -12px '+corte.toFixed(1)+'px -12px)':'';
  }
  function tiraSoltas(){[].forEach.call(document.querySelectorAll('.px-pulo,.px-solta'),function(c){c.remove()})}
  var segura=false;
  placa.addEventListener('pointerenter',function(){segura=true});
  placa.addEventListener('pointerleave',function(){segura=false});
  placa.addEventListener('focus',function(){segura=true});
  placa.addEventListener('blur',function(){segura=false});

  function canto(){
    var lado=cantoLivre(cx.getAttribute('data-lado'))?cx.getAttribute('data-lado'):cantoLivre(outro(cx.getAttribute('data-lado')))?outro(cx.getAttribute('data-lado')):null;
    if(!lado)return false;
    var t=++tok, A=areas(lado), of=oferta(); ocupado=true;
    cx.setAttribute('data-lado',lado); cx.style.setProperty('--px-chao',A.chao+'px'); cx.style.setProperty('--px-w',A.w+'px');
    placa.href=of.href; plTxt.textContent=T(of.txt); placa.setAttribute('aria-label',T(of.aria));
    cx.classList.remove('px-fora'); cx.classList.add('com-x');
    var fica=(innerWidth<=992?5.5:7.5), fim=3.7+fica, ini=null, pausa=0, ult=null;
    function quadro(agora){
      if(!ok(t))return;
      if(ini==null)ini=agora;
      if(document.hidden){ini+=agora-(ult||agora)}
      if(segura&&ult!=null&&(agora-ini)/1000>3.8)pausa+=agora-ult;
      ult=agora;
      var tt=(agora-ini-pausa)/1000;
      desenhaCanto(tt,fim,areas(lado));
      if(tt>fim+1.8){encerra(t);return}
      raf=requestAnimationFrame(quadro);
    }
    raf=requestAnimationFrame(quadro);
    return true;
  }
  function outro(l){return l==='direita'?'esquerda':'direita'}
  function encerra(t){
    if(t!==tok)return; cancelAnimationFrame(raf); cx.classList.add('px-fora'); cx.classList.remove('com-x'); placa.style.visibility='hidden';
    ocupado=false; cx.setAttribute('data-lado',outro(cx.getAttribute('data-lado')));
  }
  /* sem movimento: a cena parada no canto, enquanto o canto estiver livre */
  function cantoParado(){
    if(fechado)return;
    var lado=cantoLivre('direita')?'direita':cantoLivre('esquerda')?'esquerda':null;
    if(!lado){cx.classList.add('px-fora');cx.classList.remove('com-x');return}
    var A=areas(lado), of=oferta(); cx.setAttribute('data-lado',lado); cx.style.setProperty('--px-chao',A.chao+'px'); cx.style.setProperty('--px-w',A.w+'px');
    placa.href=of.href; plTxt.textContent=T(of.txt); placa.setAttribute('aria-label',T(of.aria));
    cx.classList.remove('px-fora'); cx.classList.add('com-x'); desenhaCanto(5,1e9,A);
  }

  /* ===== pulinho na borda de um título ou botão ===== */
  var PISOS='h1,h2,h3,.occ__n,a.btn,button.btn', ultPulo=null;
  function linhaDe(el){
    if(el.matches('a.btn,button.btn')){var b=el.getBoundingClientRect();return {l:b.left+8,r:b.right-8,y:b.top}}
    var rg=document.createRange(); rg.selectNodeContents(el);
    var rs=[].slice.call(rg.getClientRects()).filter(function(r){return r.width>6&&r.height>6}); if(!rs.length)return null;
    var topo=Math.min.apply(null,rs.map(function(r){return r.top})), fs=parseFloat(getComputedStyle(el).fontSize)||32;
    var l1=rs.filter(function(r){return r.top<topo+fs*.5});
    return {l:Math.min.apply(null,l1.map(function(r){return r.left})),r:Math.max.apply(null,l1.map(function(r){return r.right})),y:topo+fs*.12};
  }
  function preso(el){for(var e=el;e&&e!==document.body;e=e.parentElement)if(getComputedStyle(e).position==='fixed')return true;return false}
  function achaPulo(){
    var vh=innerHeight, vw=innerWidth, topoMin=navH()+10, lista=[], curto=vw<=992, pwP=curto?150:172, phP=curto?38:42;
    [].forEach.call(document.querySelectorAll(PISOS),function(el){
      if(el===ultPulo||!el.offsetParent||el.closest('nav,header,.px,#fab,#vem')||preso(el))return;
      var r=el.getBoundingClientRect(); if(r.bottom<0||r.top>vh||r.width<60)return;
      var cs=getComputedStyle(el); if(parseFloat(cs.opacity)<.9||cs.visibility==='hidden'||mexendo(el))return;
      var g=linhaDe(el); if(!g||g.r-g.l<(el.matches('.btn')?110:60))return;
      var comp=curto?58:74, span=cl((g.r-g.l)*.75,90,curto?150:200), h=Math.min(span*.42,curto?58:78);
      var x0=g.l+((g.r-g.l)-span)*Math.random(), x1=x0+span, ondaH=(span+comp*.5)*85/730;
      var R={l:x0-comp*.55,r:x1+comp*.55,t:g.y-ondaH-h-comp*.45,b:g.y-1};
      if(R.t<topoMin||g.y>vh-20||R.l<4||R.r>vw-4)return;
      /* confere só por onde ele passa: a faixa das ondas e o caminho do salto */
      if(!livre({l:x0-comp*.3,r:x1+comp*.3,t:g.y-ondaH,b:g.y-1},el))return;
      for(var k=1;k<8;k++){var u=k/8,cx2=x0+span*u,cy2=g.y-ondaH*.45-Math.sin(u*Math.PI)*h;
        if(!livre({l:cx2-comp*.45,r:cx2+comp*.45,t:cy2-comp*.3,b:Math.min(g.y-1,cy2+comp*.3)},el))return}
      /* o sol no meio das ondas: no tamanho da logo ou um pouco menor, se couber */
      var e=(span+comp*.5)/730, ax=x0-comp*.25+SOLX*e, wTop=g.y-ondaH, fS=0;
      [1,.82,.66].some(function(f){var S=caixaSol(ax,wTop,e,f);if(S.t>topoMin&&livre(S,el)){fS=f;return true}});
      if(fS)R.t=Math.min(R.t,caixaSol(ax,wTop,e,fS).t-4);
      /* onde a plaquinha cabe: no fim do salto (para a direita) ou no começo (para a esquerda) */
      var dirs=[1,-1].filter(function(dd){var xb=dd>0?x1:x0,P={l:xb-pwP/2-6,r:xb+pwP/2+6,t:g.y-ondaH*.5-phP-16,b:g.y-1};
        return P.l>4&&P.r<vw-4&&P.t>topoMin&&livre(P,el)});
      lista.push({el:el,x0:x0,x1:x1,y:g.y,h:h,comp:comp,ondaH:ondaH,R:R,fS:fS,dir:dirs.length?dirs[Math.floor(Math.random()*dirs.length)]:(Math.random()<.5?1:-1),placa:dirs.length>0});
    });
    if(!lista.length)return null;
    /* primeiro onde cabem o sol e a plaquinha; depois onde cabe um dos dois */
    var nota=function(c){return (c.fS?2:0)+(c.placa?1:0)}, mx=Math.max.apply(null,lista.map(nota)), de=lista.filter(function(c){return nota(c)===mx});
    return de[Math.floor(Math.random()*de.length)];
  }
  function pulo(){
    var p=achaPulo(); if(!p)return false;
    var t=++tok; ocupado=true; ultPulo=p.el;
    var dir=p.dir, xA=dir>0?p.x0:p.x1, xB=dir>0?p.x1:p.x0;
    var c=document.createElement('canvas'); c.className='px-pulo'; c.setAttribute('aria-hidden','true');
    var pad=p.comp*.7, L=p.R.l-pad, Tp=p.R.t-pad, W=p.R.r-p.R.l+pad*2, H=p.R.b-p.R.t+pad+8, d=Math.min(2,devicePixelRatio||1);
    c.width=Math.round(W*d); c.height=Math.round(H*d); c.style.width=W+'px'; c.style.height=H+'px';
    c.style.transform='translate('+(L+scrollX)+'px,'+(Tp+scrollY)+'px)';
    document.body.appendChild(c);
    var pl=p.placa?novaPlaca(oferta(),false):null, sx0=scrollX, sy0=scrollY;
    var ctx=c.getContext('2d'), ini=null, ult=null, pausa=0, yA=p.y-Tp, ondaW=(p.x1-p.x0)+p.comp*.5, ondaX=Math.min(p.x0,p.x1)-p.comp*.25-L;
    var fica=curtoTela()?4.2:5, sai1=pl?2.35+fica:2.6, fimT=sai1+1.1, aguaPl=p.y-p.ondaH*.5;
    var e=ondaW/730, axS=ondaX+SOLX*e, wTop=yA-p.ondaH, solH=p.ondaH+300*e*(p.fS||1), D=.75;  /* D: o peixe espera as ondas e o sol */
    function quadro(agora){
      if(!ok(t)){c.remove();if(pl)pl.remove();return}
      if(ini==null)ini=agora;
      if(pl&&pl._segura&&ult!=null&&(agora-ini-pausa)/1000>3.1)pausa+=agora-ult;
      ult=agora;
      var tt=(agora-ini-pausa)/1000;
      ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,W,H);
      var aparece=sai(fase(tt,0,.45))*(1-fase(tt,sai1+.45,sai1+.95));
      if(p.fS){
        var solY=(1-sai(fase(tt,.3,1.1)))*solH+entra(fase(tt,sai1+.05,sai1+.75))*solH;
        var raios=sai(fase(tt,.6,1.25))*(1-fase(tt,sai1,sai1+.5));
        if(solY<solH)solAtras(ctx,axS,wTop,e,p.fS,yA,solY,raios,tt);
      }
      var u=fase(tt,.3+D,1.55+D);
      if(u>0&&u<1){var f=salto(u,xA-L,xB-L,yA-p.ondaH*.45,p.h,p.comp,p.h*.1);f.agua=yA-p.ondaH*.45;desenhaPeixe(ctx,f,tt)}
      espirro(ctx,fase(tt,.3+D,.95+D),xA-L,yA-p.ondaH*.5,p.comp/COMP*.55);
      espirro(ctx,fase(tt,1.4+D,2.2+D),xB-L,yA-p.ondaH*.5,p.comp/COMP*.85);
      if(pl){
        var sp=mola(fase(tt,1.5+D,2.2+D))*(1-entra(fase(tt,sai1,sai1+.6)));
        posPlaca(pl,xB,aguaPl,sp,tt,sx0,sy0);
        espirro(ctx,fase(tt,sai1+.25,sai1+.9),xB-L,yA-p.ondaH*.5,p.comp/COMP*.5);
      }
      if(aparece>0){ctx.save();ctx.beginPath();ctx.rect(0,0,W,yA);ctx.clip();desenhaOndas(ctx,ondaX,yA-p.ondaH*aparece,ondaW,tt,aparece);ctx.restore()}
      if(tt>fimT){c.remove();if(pl)pl.remove();ocupado=false;return}
      raf=requestAnimationFrame(quadro);
    }
    raf=requestAnimationFrame(quadro);
    return true;
  }
  function curtoTela(){return innerWidth<=992}

  /* ===== celular: o peixe salta de dentro da barra de baixo e mergulha no outro botão ===== */
  function barraNaTela(){
    if(!fab||innerWidth>992||!fab.classList.contains('on')||fab.classList.contains('hz-on'))return null;
    var bs=[].filter.call(fab.children,function(b){return b.offsetWidth>0}); if(bs.length<2)return null;
    var r=fab.getBoundingClientRect(); if(r.top>innerHeight-20||r.bottom>innerHeight+4)return null;
    return bs;
  }
  function puloBarra(){
    var bs=barraNaTela(); if(!bs)return false;
    /* ele sai do "Guardar minha mesa" e mergulha sempre no "Ver cardápio" */
    var de=1, para=0;
    var ra=bs[de].getBoundingClientRect(), rb=bs[para].getBoundingClientRect();
    var xA=ra.left+ra.width*(de===1?.3:.7), xB=rb.left+rb.width*(para===0?.62:.38), agua=Math.min(ra.top,rb.top)+5;
    var comp=74, h=Math.min(98,innerHeight*.13);
    /* a faixa das ondas em cima da barra, com o sol no meio, entre os dois botões */
    var ondaW=Math.abs(xB-xA)+comp*.5, ondaH=ondaW*85/730, ondaXv=Math.min(xA,xB)-comp*.25, e=ondaW/730, fS=.85;
    var wTopV=agua-ondaH, solTopo=caixaSol(0,wTopV,e,fS).t;
    var t=++tok; ocupado=true;
    var c=document.createElement('canvas'); c.className='px-pulo'; c.setAttribute('aria-hidden','true');
    var L=Math.min(xA,xB)-comp, Tp=Math.min(agua-ondaH*.45-h-comp*.8,solTopo-4), W=Math.abs(xB-xA)+comp*2, H=agua-Tp+comp*.5, d=Math.min(2,devicePixelRatio||1);
    c.width=Math.round(W*d); c.height=Math.round(H*d); c.style.width=W+'px'; c.style.height=H+'px';
    c.style.position='fixed'; c.style.zIndex='61'; c.style.transform='translate('+L+'px,'+Tp+'px)';
    document.body.appendChild(c);
    var pl=novaPlaca(oferta(),true);
    var D=1, ctx=c.getContext('2d'), ini=null, ult=null, pausa=0, yA=agua-Tp, yW=yA-ondaH*.45, pulou=false, sai1=4.3+D, fimT=sai1+1.1;
    var oX=ondaXv-L, axS=oX+SOLX*e, wTop=yA-ondaH, solH=ondaH+300*e*fS;
    function quadro(agora){
      if(!ok(t)){c.remove();pl.remove();return}
      if(ini==null)ini=agora;
      if(pl._segura&&ult!=null&&(agora-ini-pausa)/1000>2.1+D)pausa+=agora-ult;
      ult=agora;
      var tt=(agora-ini-pausa)/1000;
      ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,W,H);
      /* primeiro as ondas, depois o sol nasce atrás delas, e só então o peixe pula */
      var aparece=sai(fase(tt,0,.45))*(1-fase(tt,sai1+.45,sai1+.95));
      var solY=(1-sai(fase(tt,.3,1.1)))*solH+entra(fase(tt,sai1+.05,sai1+.75))*solH;
      var raios=sai(fase(tt,.6,1.25))*(1-fase(tt,sai1,sai1+.5));
      if(solY<solH)solAtras(ctx,axS,wTop,e,fS,yA,solY,raios,tt);
      var u=fase(tt,.05+D,1.35+D);
      if(u>0&&u<1){var f=salto(u,xA-L,xB-L,yW,h,comp,8);f.agua=yW;desenhaPeixe(ctx,f,tt)}
      espirro(ctx,fase(tt,.05+D,.7+D),xA-L,yW,comp/COMP*.5);
      espirro(ctx,fase(tt,1.2+D,2+D),xB-L,yW,comp/COMP*.8);
      espirro(ctx,fase(tt,sai1+.2,sai1+.85),xB-L,yW,comp/COMP*.45);
      if(aparece>0){ctx.save();ctx.beginPath();ctx.rect(0,0,W,yA);ctx.clip();desenhaOndas(ctx,oX,yA-ondaH*aparece,ondaW,tt,aparece);ctx.restore()}
      if(!pulou&&tt>1.25+D&&bs[para].animate){pulou=true;
        bs[para].animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-7px) scale(1.05)'},{transform:'translateY(0) scale(1)'}],{duration:520,easing:'cubic-bezier(.3,1.6,.5,1)'})}
      posPlaca(pl,xB,agua-ondaH*.5,mola(fase(tt,1.3+D,1.95+D))*(1-entra(fase(tt,sai1,sai1+.55))),tt);
      if(tt>fimT){c.remove();pl.remove();ocupado=false;return}
      raf=requestAnimationFrame(quadro);
    }
    raf=requestAnimationFrame(quadro);
    return true;
  }

  /* ===== "O seu paraíso no Cumbuco": o peixe salta de uma ponta à outra da primeira linha da frase ===== */
  var vem=document.getElementById('vem'), tVem=0;
  function vemNaTela(){
    if(!vem)return false; var r=vem.getBoundingClientRect();
    return r.top>navH()+40&&r.bottom<innerHeight-20&&r.width>100;
  }
  function pulaVem(){
    var chs=[].slice.call(vem.querySelectorAll('.ch')).filter(function(c){return /\S/.test(c.textContent.replace(/\u00a0/g,' '))});
    if(chs.length<3)return false;
    /* a frase pode quebrar em duas ou três linhas: ele salta por cima da primeira, que tem só o logo acima */
    var tops=chs.map(function(c){return c.getBoundingClientRect().top}), lim=tops[0]+chs[0].getBoundingClientRect().height*.5;
    var linha1=chs.filter(function(c,i){return tops[i]<lim}), nL=1;
    tops.slice().sort(function(p,q){return p-q}).forEach(function(v,i,arr){if(i&&v-arr[i-1]>chs[0].getBoundingClientRect().height*.5)nL++});
    var a=linha1[0].getBoundingClientRect(), b=linha1[linha1.length-1].getBoundingClientRect(), vr=vem.getBoundingClientRect();
    var hL=vr.height/nL, comp=cl(hL*.75,56,110), agua=vr.top+hL*.55, tinta=vr.top+hL*.2;
    var logo=vem.parentElement&&vem.parentElement.querySelector('.final__logo'), teto=logo?logo.getBoundingClientRect().bottom+comp*.35+6:navH()+20;
    var pico=Math.max(teto,tinta-comp*.55), h=agua-pico; if(h<comp*.42)return false;
    var x0=a.left+a.width*.3, x1=b.right-b.width*.3;
    var t=++tok; ocupado=true; tVem=Date.now();
    var c=document.createElement('canvas'); c.className='px-pulo'; c.setAttribute('aria-hidden','true');
    var L=x0-comp, Tp=pico-comp*.6, W=x1-x0+comp*2, H=agua-Tp+comp*.6, d=Math.min(2,devicePixelRatio||1);
    c.width=Math.round(W*d); c.height=Math.round(H*d); c.style.width=W+'px'; c.style.height=H+'px';
    c.style.transform='translate('+(L+scrollX)+'px,'+(Tp+scrollY)+'px)';
    document.body.appendChild(c);
    var ctx=c.getContext('2d'), ini=null, yA=agua-Tp;
    function quadro(agora){
      if(!ok(t)){c.remove();return}
      if(ini==null)ini=agora;
      var tt=(agora-ini)/1000;
      ctx.setTransform(d,0,0,d,0,0); ctx.clearRect(0,0,W,H);
      var u=fase(tt,0,1.9);
      if(u>0&&u<1){var f=salto(u,x0-L,x1-L,yA,h,comp,comp*.2);f.agua=yA;desenhaPeixe(ctx,f,tt)}
      espirro(ctx,fase(tt,0,.75),x0-L,yA,comp/COMP*.6,true);
      espirro(ctx,fase(tt,1.72,2.6),x1-L,yA,comp/COMP*.85,true);
      if(tt>2.65){c.remove();ocupado=false;return}
      raf=requestAnimationFrame(quadro);
    }
    raf=requestAnimationFrame(quadro);
    return true;
  }

  /* ===== quando aparecer ===== */
  var tRola=0, y0=scrollY, proxima=0, seq=['canto','pulo','pulo'], seqCel=['barra','pulo','canto','barra','pulo'], nSeq=0;
  addEventListener('scroll',function(){
    tRola=Date.now(); obsCache=null;
    if(calmo){clearTimeout(cantoParado.t);cantoParado.t=setTimeout(cantoParado,250);return}
    /* a cena do canto não fica por cima do que a página trouxe para baixo dela: sai na hora */
    if(ocupado&&!cx.classList.contains('px-fora')){
      var A=areas(cx.getAttribute('data-lado'));
      if(!livre(A.cena)){tok++;cancelAnimationFrame(raf);cx.classList.add('px-fora');cx.classList.remove('com-x');placa.style.visibility='hidden';ocupado=false;proxima=Date.now()+8000}
    }
    /* pulinho em andamento: com a página andando muito, termina */
    if(ocupado&&cx.classList.contains('px-fora')&&Math.abs(scrollY-y0)>60&&!document.querySelector('.px-pulo[style*=fixed]')){tok++;tiraSoltas();ocupado=false}
  },{passive:true});
  addEventListener('resize',function(){obsCache=null;if(calmo)cantoParado()});

  function vez(){
    if(fechado||ocupado||document.hidden||Date.now()<proxima||Date.now()-tRola<1100)return;
    y0=scrollY; obsCache=null;
    if(vemNaTela()&&Date.now()-tVem>25000&&pulaVem()){proxima=Date.now()+12000;return}
    var cel=innerWidth<=992, lista=cel?seqCel:seq, quer=lista[nSeq%lista.length], feito=null;
    var faz={canto:canto,pulo:pulo,barra:puloBarra}, ordem=[quer].concat(['canto','pulo','barra'].filter(function(k){return k!==quer}));
    for(var i=0;i<ordem.length&&!feito;i++){if(ordem[i]==='barra'&&!cel)continue;if(faz[ordem[i]]())feito=ordem[i]}
    if(feito){nSeq++;proxima=Date.now()+(feito==='canto'?24000:feito==='barra'?22000:18000)+Math.random()*9000}
    else proxima=Date.now()+2500;
  }

  bx.addEventListener('click',function(e){
    e.preventDefault(); fechado=true; tok++; cancelAnimationFrame(raf);
    try{sessionStorage.setItem('px_fechado','1')}catch(er){}
    cx.classList.add('px-fora'); cx.classList.remove('com-x');
    tiraSoltas();
    setTimeout(function(){if(cx.parentNode)cx.parentNode.removeChild(cx)},400);
  });

  function comeca(){
    document.body.appendChild(cx);
    if(calmo){setTimeout(cantoParado,1500);return}
    proxima=Date.now()+5000+Math.random()*3000;
    setInterval(vez,600);
  }
})();
