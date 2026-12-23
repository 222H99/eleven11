
(function(){try{
  var once=false;
  try{once=localStorage.getItem('e11.gate.once.v1')==='1'}catch(e){}
  if(/[?&]lock=1\b/.test(location.search)||/[#&]lock=1\b/.test(location.hash)) once=false;
  try{if(localStorage.getItem('e11.forceLock.v1')==='1') once=false;}catch(e){}
  document.documentElement.setAttribute('data-gate', once?'home':'lock');
}catch(e){}})();
