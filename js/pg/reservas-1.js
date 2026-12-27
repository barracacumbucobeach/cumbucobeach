(function(){
'use strict';
var B=(window.CB&&CB.banco)||{}, URL0=String(B.url||'').replace(/\/+$/,''), CHAVE=B.chave||'';
var $=function(s){return document.querySelector(s)};
var K='cb_painel_sessao', dados=[], timer=null, alvo=null;
var F={per:'prox',dia:'',area:'',st:'',q:''};
var ST=[
  {k:'pend',n:'Aguardando confirmação',t:'pend',curto:'Faltam confirmar'},
  {k:'conf',n:'Confirmada',t:'ok',curto:'Confirmadas'},
  {k:'cheg',n:'Cliente chegou',t:'ok',curto:'Chegaram'},
  {k:'fim',n:'Concluída',t:'fim',curto:'Concluídas'},
  {k:'canc',n:'Cancelada',t:'nao',curto:'Canceladas'},
  {k:'nao',n:'Não compareceu',t:'nao',curto:'Não compareceram'}
];
var AREAS=['Área','Tenda','Salão vista mar','Salão interno'];
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function stDe(v){var s=String(v||'').toLowerCase();
  return s.indexOf('aguard')===0||s.indexOf('pend')===0?ST[0]:s.indexOf('confirm')===0?ST[1]:s.indexOf('cliente')===0||s.indexOf('chegou')===0?ST[2]:s.indexOf('conclu')===0?ST[3]:s.indexOf('cancel')===0?ST[4]:s.indexOf('não')===0||s.indexOf('nao')===0?ST[5]:{k:'outro',n:String(v||''),t:'',curto:String(v||'')}}
function areaDe(v){var s=String(v||'').toLowerCase();
  return s.indexOf('tenda')>=0?'Tenda':s.indexOf('sal')===0?(s.indexOf('mar')>=0?'Salão vista mar':'Salão interno'):/^(área|area|mesa)/.test(s)||s.indexOf('praia')>=0||s.indexOf('areia')>=0?'Área':'Sem área'}
function sessao(){try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}}
function guardar(j){var s={a:j.access_token,r:j.refresh_token,x:Date.now()+((+j.expires_in||3600)-60)*1000};try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}return s}
function esquecer(){try{localStorage.removeItem(K)}catch(e){}}
function hojeISO(){
  try{return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Fortaleza',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
  catch(e){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
}
function br(iso){var p=String(iso||'').split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:iso||''}
function semana(iso){var p=String(iso||'').split('-');if(p.length!==3)return '';return ['Domingo','Segunda','Terça','Quarta','Quinta','Sexta','Sábado'][new Date(+p[0],+p[1]-1,+p[2]).getDay()]}
function dig(s){return String(s||'').replace(/\D/g,'')}
function plural(n,um,varios){return n+' '+(n===1?um:varios)}

function pedir(caminho,o){
  o=o||{};
  var h={apikey:CHAVE,'Content-Type':'application/json'}; if(o.token)h.Authorization='Bearer '+o.token; if(o.prefer)h.Prefer=o.prefer;
  return fetch(URL0+caminho,{method:o.metodo||'GET',headers:h,body:o.corpo?JSON.stringify(o.corpo):undefined}).then(function(r){
    return r.text().then(function(t){
      var j=null; try{j=t?JSON.parse(t):null}catch(e){}
      if(!r.ok){var er=new Error((j&&(j.error_description||j.msg||j.message))||('erro '+r.status));er.status=r.status;throw er}
      return j;
    });
  });
}
function token(){
  var s=sessao(); if(!s)return Promise.reject(new Error('sem sessão'));
  if(Date.now()<s.x)return Promise.resolve(s.a);
  return pedir('/auth/v1/token?grant_type=refresh_token',{metodo:'POST',corpo:{refresh_token:s.r}}).then(function(j){return guardar(j).a});
}
function caiu(e){return e&&(e.status===401||/sem sessão/.test(e.message||'')||/refresh/i.test(e.message||''))}

function mostrar(logado){
  $('#v-login').hidden=logado; $('#v-lista').hidden=!logado; $('#sair').hidden=!logado;
  if(timer){clearInterval(timer);timer=null}
  if(logado){carregar(); timer=setInterval(function(){if(!document.hidden&&!$('#d-edit').open&&!$('#d-del').open)carregar(true)},60000)}
}
function sair(msg){esquecer(); dados=[]; $('#lista').innerHTML=''; mostrar(false); $('#l-msg').dataset.s=msg?'error':''; $('#l-msg').textContent=msg||''}

function carregar(silencio){
  if(!silencio)$('#quando').textContent='Carregando as reservas…';
  return token().then(function(t){
    return pedir('/rest/v1/reservas?select=id,codigo,nome,telefone,email,data,hora,pessoas,ambiente_nome,observacoes,status,origem,created_at&order=data.asc,hora.asc&limit=5000',{token:t});
  }).then(function(l){
    dados=l||[];
    $('#quando').textContent='Atualizado às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'. Atualiza sozinho a cada minuto.';
    desenhar();
  },function(e){
    if(caiu(e)){sair('A sessão terminou. Entre de novo.');return}
    $('#quando').textContent='Não consegui falar com o banco agora. Se o Supabase estiver em pausa, abra o painel dele e clique em Restore project. As reservas continuam chegando pelo WhatsApp.';
  });
}

/* base = período + dia + busca; os números do resumo e das áreas saem daqui */
function base(){
  var h=hojeISO(), q=F.q.toLowerCase(), qd=dig(q);
  return dados.filter(function(r){
    if(F.dia){if(r.data!==F.dia)return false}
    else if(F.per==='hoje'&&r.data!==h)return false;
    else if(F.per==='prox'&&r.data<h)return false;
    else if(F.per==='pass'&&r.data>=h)return false;
    if(!q)return true;
    return String(r.nome||'').toLowerCase().indexOf(q)>=0||String(r.email||'').toLowerCase().indexOf(q)>=0||String(r.codigo||'').toLowerCase().indexOf(q)>=0||(qd.length>=3&&dig(r.telefone).indexOf(qd)>=0);
  });
}
function noStatus(r){var k=stDe(r.status).k;return !F.st||(F.st==='conf'?(k==='conf'||k==='cheg'||k==='fim'):k===F.st)}
function visiveis(){
  var l=base().filter(function(r){return (!F.area||areaDe(r.ambiente_nome)===F.area)&&noStatus(r)});
  if(!F.dia&&(F.per==='pass'||F.per==='todas'))l=l.slice().reverse();
  return l;
}
function desenhar(){
  var b=base(), porArea=b.filter(function(r){return !F.area||areaDe(r.ambiente_nome)===F.area});
  function conta(k){return porArea.filter(function(r){return stDe(r.status).k===k}).length}
  var ativos=porArea.filter(function(r){var k=stDe(r.status).k;return k!=='canc'&&k!=='nao'}), pes=ativos.reduce(function(n,r){return n+(+r.pessoas||0)},0);
  var tiles=[['','Reservas',porArea.length,''],['pend','Faltam confirmar',conta('pend'),'pend'],['conf','Confirmadas',conta('conf')+conta('cheg')+conta('fim'),'ok'],['nao','Não compareceram',conta('nao'),'nao'],['canc','Canceladas',conta('canc'),'']];
  $('#resumo').innerHTML=tiles.map(function(t){
    return '<li><button type="button" class="rs__tile" data-st="'+t[0]+'" data-t="'+t[3]+'" aria-pressed="'+(F.st===t[0]?'true':'false')+'"><b>'+t[2]+'</b><span>'+t[1]+'</span></button></li>'}).join('')+
    '<li><div class="rs__tile rs__tile--info"><b>'+pes+'</b><span>Pessoas esperadas</span></div></li>';
  var semArea=b.filter(function(r){return areaDe(r.ambiente_nome)==='Sem área'}).length;
  $('#f-area').innerHTML=[['','Todas',b.length]].concat(AREAS.map(function(a){return [a,a,b.filter(function(r){return areaDe(r.ambiente_nome)===a}).length]})).concat(semArea?[['Sem área','Sem área',semArea]]:[]).map(function(a){
    return '<button type="button" data-v="'+esc(a[0])+'" aria-pressed="'+(F.area===a[0]?'true':'false')+'">'+esc(a[1])+'<i>'+a[2]+'</i></button>'}).join('');

  var l=visiveis(), dias=[], mapa={};
  l.forEach(function(r){if(!mapa[r.data]){mapa[r.data]=[];dias.push(r.data)}mapa[r.data].push(r)});
  var filtros=[], nomeSt={pend:'faltam confirmar',conf:'confirmadas',nao:'não compareceram',canc:'canceladas'};
  if(F.st)filtros.push(nomeSt[F.st]||F.st); if(F.area)filtros.push(F.area.toLowerCase()); if(F.q)filtros.push('busca "'+F.q+'"'); if(F.dia)filtros.push('dia '+br(F.dia));
  var limpar=filtros.length?' <button type="button" class="link" id="limpar">Limpar filtros</button>':'';
  $('#info').innerHTML=l.length?esc('Mostrando '+plural(l.length,'reserva','reservas')+(filtros.length?' ('+filtros.join(', ')+')':'')+'.')+limpar:'';
  if(!l.length){$('#lista').innerHTML='<p class="rs__vazio">Nenhuma reserva com esses filtros.'+limpar+'</p>';return}
  var h=hojeISO();
  $('#lista').innerHTML=dias.map(function(d){
    var rs=mapa[d], p=rs.reduce(function(n,r){var k=stDe(r.status).k;return n+(k==='canc'||k==='nao'?0:(+r.pessoas||0))},0);
    return '<section class="rs__day"><div class="rs__dayh"><h2>'+esc(semana(d))+', '+esc(br(d))+(d===h?' · hoje':'')+'</h2><span>'+plural(rs.length,'reserva','reservas')+' · '+plural(p,'pessoa','pessoas')+'</span></div><ul class="rs__list">'+rs.map(linha).join('')+'</ul></section>';
  }).join('');
}
function opcoes(r){
  var s=stDe(r.status), ops=ST.map(function(x){return x.n}); if(s.k==='outro'&&r.status)ops.unshift(r.status);
  return ops.map(function(n){var sel=s.k==='outro'?n===r.status:stDe(n).k===s.k;return '<option'+(sel?' selected':'')+'>'+esc(n)+'</option>'}).join('');
}
function linha(r){
  var s=stDe(r.status), a=areaDe(r.ambiente_nome), d=dig(r.telefone), wa=d?(d.length<=11?'55'+d:d):'';
  return '<li class="rs__it" data-id="'+esc(r.id)+'" data-t="'+s.t+'">'+
    '<div class="rs__hora">'+esc(String(r.hora||'').slice(0,5))+'</div>'+
    '<div><h3 class="rs__nome">'+esc(r.nome)+'</h3>'+
      '<p class="rs__sub">'+(wa?'<a href="tel:+'+esc(wa)+'">'+esc(r.telefone)+'</a>':esc(r.telefone))+(r.email?' · <a href="mailto:'+encodeURIComponent(r.email).replace(/%40/g,'@')+'">'+esc(r.email)+'</a>':'')+'</p>'+
      (r.observacoes?'<p class="rs__obs">'+esc(r.observacoes)+'</p>':'')+
      '<p class="rs__obs">'+esc(r.codigo)+'</p></div>'+
    '<div class="rs__onde"><span class="rs__tipo" data-a="'+esc(a)+'">'+esc(r.ambiente_nome||'Sem área')+'</span><span class="rs__pes">'+plural(+r.pessoas||0,'pessoa','pessoas')+'</span></div>'+
    '<div class="rs__acts">'+
      '<select data-acao="st" data-t="'+s.t+'" aria-label="Situação da reserva de '+esc(r.nome)+'">'+opcoes(r)+'</select>'+
      (wa?'<a href="https://wa.me/'+esc(wa)+'" target="_blank" rel="noopener" aria-label="WhatsApp de '+esc(r.nome)+'">WhatsApp</a>':'')+
      '<button type="button" data-acao="editar" aria-label="Editar a reserva de '+esc(r.nome)+'">Editar</button>'+
      '<button type="button" class="rs__del" data-acao="excluir" aria-label="Excluir a reserva de '+esc(r.nome)+'">Excluir</button>'+
    '</div></li>';
}
function achar(el){var li=el.closest('li[data-id]'), id=li&&li.getAttribute('data-id');return dados.filter(function(x){return x.id===id})[0]}

/* situação direto na lista */
$('#lista').addEventListener('change',function(e){
  if(e.target.getAttribute('data-acao')!=='st')return;
  var r=achar(e.target); if(!r)return; var antes=r.status, novo=e.target.value; e.target.disabled=true;
  token().then(function(t){return pedir('/rest/v1/reservas?id=eq.'+encodeURIComponent(r.id),{metodo:'PATCH',token:t,prefer:'return=minimal',corpo:{status:novo,updated_at:new Date().toISOString()}})})
  .then(function(){r.status=novo;desenhar()},function(er){if(caiu(er)){sair('A sessão terminou. Entre de novo.');return}e.target.disabled=false;e.target.value=antes;$('#quando').textContent='Não consegui salvar a situação. Tente de novo.'});
});
/* editar e excluir */
$('#lista').addEventListener('click',function(e){
  var b=e.target.closest('button[data-acao]'); if(!b)return;
  var r=achar(b); if(!r)return; alvo=r;
  if(b.getAttribute('data-acao')==='editar'){
    $('#e-nome').value=r.nome||''; $('#e-tel').value=r.telefone||''; $('#e-email').value=r.email||''; $('#e-data').value=r.data||''; $('#e-hora').value=String(r.hora||'').slice(0,5);
    $('#e-pes').value=r.pessoas||''; $('#e-amb').value=r.ambiente_nome||''; $('#e-obs').value=r.observacoes||'';
    $('#e-st').innerHTML=opcoes(r);
    var lug={}; dados.forEach(function(x){if(x.ambiente_nome)lug[x.ambiente_nome]=1}); AREAS.forEach(function(x){lug[x]=1});
    $('#e-lugares').innerHTML=Object.keys(lug).sort().map(function(x){return '<option value="'+esc(x)+'">'}).join('');
    $('#e-msg').textContent=''; $('#d-edit').showModal(); $('#e-nome').focus();
  }else{
    $('#x-quem').textContent=(r.nome||'')+', '+br(r.data)+' às '+String(r.hora||'').slice(0,5)+', '+plural(+r.pessoas||0,'pessoa','pessoas')+(r.ambiente_nome?', '+r.ambiente_nome:'')+'.';
    $('#x-msg').textContent=''; $('#d-del').showModal();
  }
});
[].forEach.call(document.querySelectorAll('[data-fechar]'),function(b){b.addEventListener('click',function(){b.closest('dialog').close()})});
$('#f-edit').addEventListener('submit',function(e){
  e.preventDefault(); if(!alvo)return; var m=$('#e-msg'); m.dataset.s='error';
  var c={nome:$('#e-nome').value.trim(),telefone:$('#e-tel').value.trim(),email:$('#e-email').value.trim(),data:$('#e-data').value,hora:$('#e-hora').value.slice(0,5),pessoas:parseInt($('#e-pes').value,10),ambiente_nome:$('#e-amb').value.trim(),observacoes:$('#e-obs').value.trim(),status:$('#e-st').value};
  var d=dig(c.telefone);
  if(c.nome.length<3){m.textContent='Escreva o nome.';$('#e-nome').focus();return}
  if(d.length<10||d.length>13){m.textContent='Confira o WhatsApp, com DDD.';$('#e-tel').focus();return}
  if(c.email&&!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(c.email)){m.textContent='Confira o e-mail ou deixe em branco.';$('#e-email').focus();return}
  if(!/^\d{4}-\d{2}-\d{2}$/.test(c.data)){m.textContent='Escolha o dia.';$('#e-data').focus();return}
  if(!/^[0-2]\d:[0-5]\d$/.test(c.hora)){m.textContent='Escolha o horário.';$('#e-hora').focus();return}
  if(!(c.pessoas>0)||c.pessoas>500){m.textContent='Diga quantas pessoas.';$('#e-pes').focus();return}
  m.dataset.s=''; m.textContent='Salvando…'; c.updated_at=new Date().toISOString();
  var bt=e.target.querySelector('[type=submit]'); bt.disabled=true;
  token().then(function(t){return pedir('/rest/v1/reservas?id=eq.'+encodeURIComponent(alvo.id),{metodo:'PATCH',token:t,prefer:'return=minimal',corpo:c})})
  .then(function(){bt.disabled=false;Object.keys(c).forEach(function(k){if(k!=='updated_at')alvo[k]=c[k]});dados.sort(function(a,b){return a.data<b.data?-1:a.data>b.data?1:String(a.hora)<String(b.hora)?-1:String(a.hora)>String(b.hora)?1:0});$('#d-edit').close();desenhar()},
        function(er){bt.disabled=false;if(caiu(er)){$('#d-edit').close();sair('A sessão terminou. Entre de novo.');return}m.dataset.s='error';m.textContent='Não consegui salvar'+(er.status?': '+er.message:'. Confira a internet e tente de novo.')});
});
$('#f-del').addEventListener('submit',function(e){
  e.preventDefault(); if(!alvo)return; var m=$('#x-msg'), bt=e.target.querySelector('[type=submit]'); m.dataset.s=''; m.textContent='Excluindo…'; bt.disabled=true;
  token().then(function(t){return pedir('/rest/v1/reservas?id=eq.'+encodeURIComponent(alvo.id),{metodo:'DELETE',token:t,prefer:'return=minimal'})})
  .then(function(){bt.disabled=false;dados=dados.filter(function(x){return x!==alvo});alvo=null;$('#d-del').close();desenhar()},
        function(er){bt.disabled=false;if(caiu(er)){$('#d-del').close();sair('A sessão terminou. Entre de novo.');return}m.dataset.s='error';m.textContent='Não consegui excluir'+(er.status?': '+er.message:'. Confira a internet e tente de novo.')});
});

/* filtros */
function pressionar(host,v){[].forEach.call(host.querySelectorAll('button'),function(x){x.setAttribute('aria-pressed',x.getAttribute('data-v')===v?'true':'false')})}
$('#f-per').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;F.per=b.getAttribute('data-v');F.dia='';$('#f-dia').value='';pressionar($('#f-per'),F.per);desenhar()});
$('#f-dia').addEventListener('change',function(e){F.dia=e.target.value;pressionar($('#f-per'),F.dia?'':F.per);desenhar()});
$('#f-area').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;F.area=b.getAttribute('data-v');desenhar()});
$('#resumo').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var v=b.getAttribute('data-st');F.st=F.st===v?'':v;desenhar()});
$('#busca').addEventListener('input',function(e){F.q=e.target.value.trim();desenhar()});
document.addEventListener('click',function(e){if(e.target.id!=='limpar')return;F.area='';F.st='';F.q='';F.dia='';$('#busca').value='';$('#f-dia').value='';pressionar($('#f-per'),F.per);desenhar()});
$('#atualizar').addEventListener('click',function(){carregar()});
$('#sair').addEventListener('click',function(){
  var s=sessao(); if(s)pedir('/auth/v1/logout',{metodo:'POST',token:s.a}).catch(function(){});
  sair('');
});
$('#csv').addEventListener('click',function(){
  var l=visiveis(), c=function(v){v=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(v))v="'"+v;return '"'+v.replace(/"/g,'""')+'"'};
  var t='﻿'+['Data;Hora;Nome;WhatsApp;E-mail;Pessoas;Área;Lugar;Situação;Observações;Código'].concat(l.map(function(r){
    return [br(r.data),r.hora,r.nome,r.telefone,r.email,r.pessoas,areaDe(r.ambiente_nome),r.ambiente_nome,r.status,r.observacoes,r.codigo].map(c).join(';')})).join('\r\n');
  var a=document.createElement('a'); a.href=window.URL.createObjectURL(new Blob([t],{type:'text/csv;charset=utf-8'})); a.download='reservas-cumbuco-beach-'+hojeISO()+'.csv';
  document.body.appendChild(a); a.click(); setTimeout(function(){window.URL.revokeObjectURL(a.href);a.remove()},500);
});
$('#f-login').addEventListener('submit',function(e){
  e.preventDefault(); var m=$('#l-msg'), em=$('#l-email').value.trim(), se=$('#l-senha').value;
  m.dataset.s=''; if(!em||!se){m.dataset.s='error';m.textContent='Escreva o e-mail ou nome de usuário e a senha.';return}
  m.textContent='Entrando…';
  pedir('/auth/v1/token?grant_type=password',{metodo:'POST',corpo:{email:CB.loginEmail(em),password:se}}).then(function(j){
    guardar(j); $('#l-senha').value=''; m.textContent=''; mostrar(true);
  },function(er){
    m.dataset.s='error';
    m.textContent=/invalid login|invalid_grant/i.test(er.message)?'Usuário ou senha incorretos.':
      er.status?'O Supabase respondeu: '+er.message:'Não consegui falar com o banco. Confira a internet ou se o Supabase está em pausa.';
  });
});

/* primeiro acesso: com a equipe ainda vazia, o próprio site cria o primeiro usuário */
function equipe(corpo){
  return fetch(URL0+'/functions/v1/equipe',{method:'POST',headers:{apikey:CHAVE,'Content-Type':'application/json'},body:JSON.stringify(corpo)}).then(function(r){
    return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw new Error(j.erro||('erro '+r.status));return j})});
}
function conferirPrimeiro(){
  equipe({acao:'estado'}).then(function(j){var v=!!j.vazio;$('#f-primeiro').hidden=!v;$('#f-login').hidden=v},function(){});
}
$('#f-primeiro').addEventListener('submit',function(e){
  e.preventDefault(); var m=$('#n-msg'), lo=$('#n-login').value.trim(), se=$('#n-senha').value; m.dataset.s='error';
  if(lo.indexOf('@')>=0?!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(lo):lo.length<3){m.textContent='Escreva um e-mail válido ou um nome com pelo menos 3 letras.';$('#n-login').focus();return}
  if(se.length<8){m.textContent='A senha precisa ter pelo menos 8 caracteres.';$('#n-senha').focus();return}
  if(se!==$('#n-senha2').value){m.textContent='As duas senhas estão diferentes.';$('#n-senha2').focus();return}
  m.dataset.s=''; m.textContent='Criando o seu acesso…'; var bt=e.target.querySelector('button'); bt.disabled=true;
  equipe({acao:'primeiro',login:lo,senha:se}).then(function(){
    return pedir('/auth/v1/token?grant_type=password',{metodo:'POST',corpo:{email:CB.loginEmail(lo),password:se}});
  }).then(function(j){bt.disabled=false;guardar(j);$('#n-senha').value='';$('#n-senha2').value='';m.textContent='';$('#f-primeiro').hidden=true;$('#f-login').hidden=false;mostrar(true)},
          function(er){bt.disabled=false;m.dataset.s='error';m.textContent='Não consegui criar. '+er.message;conferirPrimeiro()});
});

if(!URL0||!CHAVE){$('#v-login').hidden=false;$('#l-msg').dataset.s='error';$('#l-msg').textContent='O banco está desligado em js/site.js (bloco BANCO).';$('#f-login').querySelector('button').disabled=true}
else{mostrar(!!sessao()); if(!sessao())conferirPrimeiro()}
})();
