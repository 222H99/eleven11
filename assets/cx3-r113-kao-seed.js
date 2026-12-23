
(function(){
  try{
    if(localStorage.getItem('e11.kao.seed2'))return;
    var raw=localStorage.getItem('e11.kao.cards.v1');
    var list=[]; try{list=JSON.parse(raw||'[]')||[]}catch(e){list=[]}
    var seed=['( ˘ ³˘)','(๑•́ ₃ •̀๑)','( • ̀ω•́ )','(๑>؂<๑)','( ˘ω˘ )','( ´ ▽ ` )','(つ≧▽≦)つ','(๑˃̵ᴗ˂̵)','( ˶‾᷄ ⁻̫ ‾᷅˵ )','(๑´ㅂ`๑)','( ・∇・)','(๑•̀ㅂ•́)و✧','( ˘ ³˘)♥','(ღ˘⌣˘ღ)','( ˃̶͈ ˂̶͈ )','(๑ơ ₃ ơ)♥','( ˶ᵔ ᵕ ᵔ˶ )','(๑˘︶˘๑)','( ˙꒳˙ )','(๑>ᴗ<๑)','( ˶ᵔᵕᵔ˶ )♡','(๑ᵔ⤙ᵔ๑)','(｡•́︿•̀｡)','(๑•̀ㅁ•́๑)✧'];
    var has={}; list.forEach(function(x){has[String((x&&x.kao)||'').trim()]=1});
    var d=new Date(),day=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);
    seed.forEach(function(v,i){ if(has[v])return; has[v]=1; list.push({id:'s'+Date.now()+i,day:day,kao:v,by:'partner',ts:Date.now()+i}); });
    localStorage.setItem('e11.kao.cards.v1',JSON.stringify(list.slice(-60)));
    localStorage.setItem('e11.kao.seed2','1');
  }catch(e){}
})();
