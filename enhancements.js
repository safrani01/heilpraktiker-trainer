(function(){
"use strict";
const A=window.HPApp;
if(!A||!A.V||!A.state)return;
const esc=A.esc;
const dayNo=()=>Math.floor(Date.now()/864e5-new Date().getTimezoneOffset()/1440);
const goalOf=s=>Math.min(50,Math.max(5,Number(s.dailyGoal)||10));
function dayStreak(s){
  const daily=s.daily||{},now=dayNo();
  let start=daily[now]&&(daily[now].questions||daily[now].lessons||daily[now].cases)?now:now-1;
  let n=0;
  for(let i=0;i<366;i++){const d=daily[start-i];if(d&&(d.questions||d.lessons||d.cases))n++;else break}
  return n;
}
function weakTopics(s){
  return A.TOPICS.map(t=>{
    const rows=A.QS.filter(q=>q.t===t.id).map(q=>s.st&&s.st[q.id]).filter(Boolean);
    const seen=rows.reduce((n,x)=>n+(x.seen||0),0);
    const right=rows.reduce((n,x)=>n+(x.right||0),0);
    return{id:t.id,name:t.name,seen,accuracy:seen?Math.round(right/seen*100):0};
  }).filter(x=>x.seen>=3).sort((a,b)=>a.accuracy-b.accuracy||b.seen-a.seen).slice(0,3);
}
function dashboard(){
  const s=A.state,now=dayNo(),d=(s.daily||{})[now]||{},goal=goalOf(s),done=d.questions||0,progress=Math.min(100,Math.round(done/goal*100));
  const streak=dayStreak(s),weak=weakTopics(s);
  const accuracy=d.questions?Math.round((d.correct||0)/d.questions*100):0;
  return '<section class="daily-dashboard" aria-label="Täglicher Lernfortschritt">'+
    '<div class="dash-top"><div><b>🎯 Dein Tagesziel</b><div class="dash-meta">'+done+' von '+goal+' Fragen · '+(d.lessons||0)+' Lektionen · '+(d.cases||0)+' Fallfragen</div></div><div class="dash-number">'+progress+' %</div></div>'+
    '<div class="bar"><i style="width:'+progress+'%"></i></div>'+
    '<div class="row"><span class="dash-meta">🔥 Lernserie: <b>'+streak+' Tage</b></span><span class="dash-meta">Heute richtig: <b>'+accuracy+' %</b></span></div>'+
    (weak.length?'<div style="margin-top:12px"><b class="mut">Deine aktuellen Schwachstellen</b>'+weak.map(w=>'<div class="dash-weak"><span>'+esc(w.name)+' · '+w.accuracy+' %</span><button type="button" data-review-topic="'+w.id+'">Üben</button></div>').join('')+'</div>':'<div class="dash-meta" style="margin-top:10px">Beantworte einige Fragen – dann erscheinen hier automatisch deine schwächsten Themen.</div>')+
    '</section>';
}
window.HPAppRepeatTopic=id=>{const t=A.TOPICS.find(x=>x.id===id);if(t)A.quiz(A.shuffle(A.QS.filter(q=>q.t===id)).slice(0,10),'Wiederholung: '+t.name)};
document.addEventListener('click',event=>{const button=event.target.closest('[data-review-topic]');if(button)window.HPAppRepeatTopic(button.getAttribute('data-review-topic'))});
const home=A.V.home;
A.V.home=function(){home();const root=document.querySelector('#v');if(root)root.insertAdjacentHTML('beforeend',dashboard())};
const stat=A.V.stat;
A.V.stat=function(){
  stat();
  const root=document.querySelector('#v');if(!root)return;
  const s=A.state,now=dayNo(),goal=goalOf(s),daily=s.daily||{};
  const days=['Mo','Di','Mi','Do','Fr','Sa','So'];
  const bars=Array.from({length:7},(_,i)=>{
    const day=now-(6-i),d=daily[day]||{},n=(d.questions||0)+(d.lessons||0)*2+(d.cases||0);
    return{n,label:days[(new Date((day+new Date().getTimezoneOffset()/1440)*864e5)).getDay()===0?6:new Date((day+new Date().getTimezoneOffset()/1440)*864e5).getDay()-1]};
  });
  const max=Math.max(1,...bars.map(x=>x.n));
  const section='<section class="daily-dashboard"><div class="dash-top"><b>📅 Aktivität der letzten sieben Tage</b><span class="dash-meta">🔥 '+dayStreak(s)+' Tage Lernserie</span></div><div class="week-bars">'+bars.map(x=>'<span><i style="height:'+Math.max(4,Math.round(x.n/max*54))+'px"></i>'+x.label+'</span>').join('')+'</div><div class="dash-meta">Fragen, abgeschlossene Lektionen und bewertete Fallfragen werden lokal auf diesem Gerät gezählt.</div><div class="row" style="margin-top:12px"><label for="dailyGoalInput"><b>Tägliches Fragenziel</b></label><input id="dailyGoalInput" type="number" min="5" max="50" step="5" value="'+goal+'" style="width:82px;padding:8px;border:1px solid var(--bd);border-radius:9px;background:var(--card);color:var(--tx)" onchange="HPApp.state.dailyGoal=Math.min(50,Math.max(5,Number(this.value)||10));HPApp.save();go(\'stat\')"></div></section>';
  root.insertAdjacentHTML('afterbegin',section);
};
const trainer=A.V.trainer;
if(trainer)A.V.trainer=function(){trainer();const root=document.querySelector('#v');if(root){const n=A.dueQs().length;root.insertAdjacentHTML('afterbegin','<div class="card"><b>🧠 Langzeit-Wiederholung</b><p class="mut">Richtige Antworten wandern schrittweise in längere Abstände (1, 3, 7, 14 und 30 Tage). Auch bereits sichere Fragen kommen regelmäßig zurück; falsche Antworten starten wieder am Anfang.</p><p class="mut">'+n+' Fragen sind jetzt zur Wiederholung fällig.</p></div>')}};
function networkStatus(){
  const header=document.querySelector('header');if(!header)return;
  let el=document.getElementById('networkStatus');
  if(!el){el=document.createElement('small');el.id='networkStatus';header.appendChild(el)}
  el.textContent=navigator.onLine?'● Online · Aktualisierung wird beim Öffnen geprüft':'● Offline · gespeicherte Inhalte verfügbar';
  el.style.color=navigator.onLine?'rgba(255,255,255,.82)':'#ffe3a3';
}
networkStatus();
window.addEventListener('online',networkStatus);
window.addEventListener('offline',networkStatus);
if('serviceWorker' in navigator){
  navigator.serviceWorker.getRegistration().then(reg=>{
    if(!reg)return;
    reg.update().catch(()=>{});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)reg.update().catch(()=>{})});
  }).catch(()=>{});
}
A.V.home();
})();