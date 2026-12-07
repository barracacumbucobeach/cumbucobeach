/* porta da área do administrador: mesmo login (Supabase) da página reservas.html */
(function(){
'use strict';
var B=(window.CB&&CB.banco)||{}, U=String(B.url||'').replace(/\/+$/,''), C=B.chave||'', K='cb_painel_sessao';
var $=function(s){return document.querySelector(s)}, raiz=document.documentElement;
function sessao(){try{return JSON.parse(localStorage.getItem(K)||'null')}catch(e){return null}}
function guardar(j){var s={a:j.access_token,r:j.refresh_token,x:Date.now()+((+j.expires_in||3600)-60)*1000};try{localStorage.setItem(K,JSON.stringify(s))}catch(e){}return s}
function pedir(caminho,o){
  o=o||{}; var h={apikey:C,'Content-Type':'application/json'}; if(o.token)h.Authorization='Bearer '+o.token;
  return fetch(U+caminho,{method:o.metodo||'GET',headers:h,body:o.corpo?JSON.stringify(o.corpo):undefined}).then(function(r){
    return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}
      if(!r.ok){var er=new Error((j&&(j.error_description||j.msg||j.message))||('erro '+r.status));er.status=r.status;throw er}return j});
  });
}
function abrir(){raiz.className=raiz.className.replace(/\s*cb-tranca/g,'');$('#porta-area').hidden=true;$('#p-sair').hidden=false}
function fechar(msg){
  try{localStorage.removeItem(K)}catch(e){}
  if(!/cb-tranca/.test(raiz.className))raiz.className+=' cb-tranca';
  $('#porta-area').hidden=false;$('#p-sair').hidden=true;$('#p-msg').dataset.s=msg?'error':'';$('#p-msg').textContent=msg||'';
}
function conferir(){
  var s=sessao(); if(!s||!s.a){fechar('');
    /* primeiro acesso (nenhum usuário criado ainda): é feito na página de reservas */
    fetch(U+'/functions/v1/equipe',{method:'POST',headers:{apikey:C,'Content-Type':'application/json'},body:JSON.stringify({acao:'estado'})}).then(function(r){return r.json()}).then(function(j){if(j&&j.vazio)location.replace('reservas.html')}).catch(function(){});
    return}
  var t=Date.now()<s.x?Promise.resolve(s.a):pedir('/auth/v1/token?grant_type=refresh_token',{metodo:'POST',corpo:{refresh_token:s.r}}).then(function(j){return guardar(j).a});
  t.then(function(a){return pedir('/auth/v1/user',{token:a})}).then(abrir,function(e){
    if(e&&e.status)fechar('A sessão terminou. Entre de novo.'); /* o banco recusou a sessão */
    else abrir(); /* sem internet ou banco em pausa: este aparelho já tinha entrado antes */
  });
}
$('#p-form').addEventListener('submit',function(e){
  e.preventDefault(); var m=$('#p-msg'), em=$('#p-email').value.trim(), se=$('#p-senha').value;
  m.dataset.s=''; if(!em||!se){m.dataset.s='error';m.textContent='Escreva o e-mail ou nome de usuário e a senha.';return}
  m.textContent='Entrando…';
  pedir('/auth/v1/token?grant_type=password',{metodo:'POST',corpo:{email:CB.loginEmail(em),password:se}}).then(function(j){
    guardar(j);$('#p-senha').value='';m.textContent='';abrir();
  },function(er){
    m.dataset.s='error';
    m.textContent=/invalid login|invalid_grant/i.test(er.message)?'Usuário ou senha incorretos.':
      er.status?'O Supabase respondeu: '+er.message:'Não consegui falar com o banco. Confira a internet ou se o Supabase está em pausa.';
  });
});
$('#p-sair').addEventListener('click',function(){
  var s=sessao(); if(s)pedir('/auth/v1/logout',{metodo:'POST',token:s.a}).catch(function(){});
  fechar('');
});
if(!U||!C){$('#porta-area').hidden=false;$('#p-msg').dataset.s='error';$('#p-msg').textContent='O banco está desligado em js/site.js (bloco BANCO), então não há como entrar.';$('#p-form').querySelector('button').disabled=true}
else conferir();
})();
