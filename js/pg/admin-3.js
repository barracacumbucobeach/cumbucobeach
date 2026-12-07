/* usuários da área do administrador: função "equipe" do Supabase (supabase/functions/equipe/index.ts) */
(function(){
'use strict';
var B=(window.CB&&CB.banco)||{}, $=function(s){return document.querySelector(s)}, carregado=false, eu='';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function chamar(corpo){
  return CB.tokenPainel().then(function(t){
    return fetch(String(B.url).replace(/\/+$/,'')+'/functions/v1/equipe',{method:'POST',headers:{apikey:B.chave,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(corpo)});
  }).then(function(r){
    return r.text().then(function(t){var j=null;try{j=t?JSON.parse(t):null}catch(e){}
      if(r.status===404){var f=new Error('falta');f.falta=true;throw f}
      if(!r.ok)throw new Error((j&&(j.erro||j.message||j.msg))||('erro '+r.status));
      return j||{}});
  },function(e){if(e&&/Entre|sessão/.test(e.message||''))throw e;var f=new Error('falta');f.falta=true;throw f});
}
function quando(s){return s?new Date(s).toLocaleDateString('pt-BR'):''}
function listar(){
  var st=$('#us-estado'); st.textContent='Carregando os usuários…';
  chamar({acao:'listar'}).then(function(j){
    carregado=true; eu=j.eu||''; $('#us-ativar').hidden=true; $('#us-novo').hidden=false;
    var l=(j.usuarios||[]).slice().sort(function(a,b){return String(a.nome||a.email).localeCompare(String(b.nome||b.email))});
    st.textContent=l.length+(l.length===1?' pessoa tem acesso.':' pessoas têm acesso.');
    $('#us-list').innerHTML=l.map(function(u){
      return '<li data-id="'+esc(u.id)+'"><div><b>'+esc(u.nome||u.email)+(u.id===eu?' (você)':'')+'</b><span>'+(u.nome?'Entra com nome de usuário':'Entra com e-mail')+' · criado em '+esc(quando(u.criado))+(u.ultimo?' · último acesso em '+esc(quando(u.ultimo)):' · ainda não entrou')+'</span></div>'+
        (u.id===eu?'':'<button type="button" class="btn btn--sm btn--line" data-tirar>Tirar acesso</button>')+'</li>'}).join('');
  },function(e){
    $('#us-list').innerHTML='';
    if(e.falta){$('#us-ativar').hidden=false;$('#us-novo').hidden=true;st.textContent='O cadastro de usuários ainda não está ligado no Supabase. Veja o passo a passo abaixo.'}
    else st.textContent='Não consegui carregar os usuários. '+e.message;
  });
}
document.addEventListener('cb-usuarios',function(){if(!carregado)listar()});
$('#us-conferir').addEventListener('click',listar);
$('#us-form').addEventListener('submit',function(e){
  e.preventDefault(); var m=$('#us-msg'), em=$('#us-email').value.trim(), se=$('#us-senha').value; m.dataset.s='error';
  if(em.indexOf('@')>=0?!/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i.test(em):em.length<3){m.textContent='Escreva um e-mail válido ou um nome com pelo menos 3 letras.';$('#us-email').focus();return}
  if(se.length<8){m.textContent='A senha precisa ter pelo menos 8 caracteres.';$('#us-senha').focus();return}
  m.dataset.s=''; m.textContent='Criando…'; var bt=e.target.querySelector('button'); bt.disabled=true;
  chamar({acao:'criar',login:em,senha:se}).then(function(){bt.disabled=false;m.textContent='Usuário criado. Passe o '+(em.indexOf('@')>=0?'e-mail':'nome de usuário')+' e a senha para a pessoa.';$('#us-email').value='';$('#us-senha').value='';listar()},
    function(er){bt.disabled=false;m.dataset.s='error';m.textContent=er.falta?'O cadastro ainda não está ligado no Supabase.':'Não consegui criar. '+er.message});
});
/* trocar a própria senha: direto no login do Supabase, com a sessão de quem está logado */
$('#ms-form').addEventListener('submit',function(e){
  e.preventDefault(); var m=$('#ms-msg'), s1=$('#ms-1').value, s2=$('#ms-2').value; m.dataset.s='error';
  if(s1.length<8){m.textContent='A senha precisa ter pelo menos 8 caracteres.';$('#ms-1').focus();return}
  if(s1!==s2){m.textContent='As duas senhas estão diferentes.';$('#ms-2').focus();return}
  m.dataset.s=''; m.textContent='Trocando…'; var bt=e.target.querySelector('button'); bt.disabled=true;
  CB.tokenPainel().then(function(t){
    return fetch(String(B.url).replace(/\/+$/,'')+'/auth/v1/user',{method:'PUT',headers:{apikey:B.chave,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({password:s1})});
  }).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok)throw new Error(j.msg||j.error_description||j.message||('erro '+r.status));return j})})
  .then(function(){bt.disabled=false;$('#ms-1').value='';$('#ms-2').value='';m.textContent='Senha trocada. Use a nova na próxima vez que entrar.'},
        function(er){bt.disabled=false;m.dataset.s='error';m.textContent='Não consegui trocar. '+er.message});
});
$('#us-list').addEventListener('click',function(e){
  var b=e.target.closest('[data-tirar]'); if(!b)return; var li=b.closest('li');
  if(!b.dataset.ok){b.dataset.ok='1';b.textContent='Confirmar: tirar o acesso';return}
  b.disabled=true;
  chamar({acao:'excluir',id:li.getAttribute('data-id')}).then(listar,function(er){b.disabled=false;delete b.dataset.ok;b.textContent='Tirar acesso';$('#us-estado').textContent='Não consegui tirar o acesso. '+er.message});
});
})();
