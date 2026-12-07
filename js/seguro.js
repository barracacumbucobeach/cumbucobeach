/* Segurança: não deixa o site ser aberto dentro de outra página (golpe de clique escondido). */
(function(){
  if(window.top===window.self)return;
  try{window.top.location.replace(window.self.location.href)}
  catch(e){document.documentElement.style.display='none'}
})();
