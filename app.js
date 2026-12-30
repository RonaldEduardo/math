(() => {
const modules=["Fundamentos numéricos","Álgebra e modelagem","Geometria","Funções e gráficos","Trigonometria e geometria analítica","Lógica e matemática discreta","Probabilidade e estatística","Pré-cálculo","Cálculo diferencial e integral","Álgebra linear","Matemática aplicada"];
const levels=["Rápido","Intermediário","Desafiador"], intervals=[1,3,7,14,30], storeKey="caderno-mat-v1";
const bank=globalThis.QUESTIONS;
const byId=new Map(bank.map(q=>[q.id,q]));
const moduleSizes=modules.map((_,i)=>bank.filter(q=>q.module===i+1).length);
const empty=()=>({version:1,history:[],goal:5});
const day=(time=Date.now())=>{const d=new Date(time);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")};
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const info=(state,id)=>{const h=state.history.filter(r=>r.id===id);let streak=0;for(const r of h){streak=r.correct?streak+1:0}const last=h.at(-1);return{count:h.length,last,streak,due:last?last.at+intervals[Math.min(Math.max(streak-1,0),4)]*86400000:0}};
const stats=(state,mod)=>{const h=state.history.filter(r=>!mod||byId.get(r.id)?.module===mod);return{total:h.length,right:h.filter(r=>r.correct).length,unique:new Set(h.map(r=>r.id)).size}};
const xp=state=>state.history.reduce((sum,r)=>sum+(r.correct?5+5*byId.get(r.id).level:2),0);
const streak=state=>{const dates=new Set(state.history.map(r=>day(r.at)));const d=new Date();if(!dates.has(day(d)))d.setDate(d.getDate()-1);let s=0;while(dates.has(day(d))){s++;d.setDate(d.getDate()-1)}return s};
function validate(raw){if(!raw||raw.version!==1||!Array.isArray(raw.history)||raw.history.length>100000||!Number.isInteger(raw.goal)||raw.goal<1||raw.goal>50)throw Error("Formato de backup inválido.");return{version:1,goal:raw.goal,history:raw.history.map(r=>{if(!r||!byId.has(r.id)||typeof r.correct!=="boolean"||!Number.isSafeInteger(r.at)||r.at<0||r.at>Date.now()+86400000)throw Error("Registro inválido no backup.");return{id:r.id,correct:r.correct,at:r.at}}).sort((a,b)=>a.at-b.at)}}
function select(state,{count=1,level=0,mod=0,mode="normal"}={}){
 const pool=bank.filter(q=>(!level||q.level===level)&&(!mod||q.module===mod));
 if(mode==="review"){const due=pool.filter(q=>{const i=info(state,q.id);return i.count&&i.due<=Date.now()});return shuffle(due).sort((a,b)=>info(state,a.id).streak-info(state,b.id).streak).slice(0,count)}
 const priority=q=>{const i=info(state,q.id);const st=stats(state,q.module);return (i.count?0:6)+(q.module===2?2:0)+(q.module===1||q.module===3||q.module===6?1:0)+(st.total>=3?3*(1-st.right/st.total):0)-(i.count&&Date.now()-i.last.at<86400000?8:0)-i.count*.2};
 const ranked=shuffle(pool).sort((a,b)=>priority(b)-priority(a));
 const chosen=[];while(chosen.length<Math.min(count,pool.length)){const target=(chosen.length%3)+1;const next=ranked.find(q=>!chosen.includes(q)&&(!level?q.level===target:true)&&(!chosen.length||q.module!==chosen.at(-1).module))||ranked.find(q=>!chosen.includes(q)&&(!level?q.level===target:true))||ranked.find(q=>!chosen.includes(q));if(!next)break;chosen.push(next)}return chosen
}
const core={modules,levels,empty,day,info,stats,xp,streak,validate,select};
if(typeof module!=="undefined"&&module.exports){module.exports=core;return}
const app=document.querySelector("#app"),nav=document.querySelector("#nav");
let state, storageError=false;
try{state=localStorage.getItem(storeKey)?validate(JSON.parse(localStorage.getItem(storeKey))):empty()}catch{state=empty();storageError=true}
function save(){try{localStorage.setItem(storeKey, JSON.stringify(state));storageError=false}catch{storageError=true}}
let session=null,view="home",filter=0;
const el=(tag,attributes={},children=[])=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(attributes)){if(k==="class")n.className=v;else if(k==="onclick")n.addEventListener("click",v);else if(k==="text")n.textContent=v;else n.setAttribute(k,v)}for(const c of children)n.append(c);return n};
const text=(tag,t,cls="")=>el(tag,{text:t,class:cls});
const btn=(t,fn,cls="")=>el("button",{class:cls,type:"button",onclick:fn,text:t});
const card=(...children)=>el("section",{class:"card"},children);
const row=(...children)=>el("div",{class:"row"},children);
const bar=(n)=>{const i=el("i");i.style.width=Math.min(100,Math.max(0,n))+"%";return el("div",{class:"progress"},[i])};
const stat=(n,label)=>el("div",{class:"stat"},[text("strong",String(n)),text("small",label)]);
const title=(t,sub)=>[text("h1",t),text("p",sub,"muted")];
function show(v){view=v;session=null;render();window.scrollTo(0,0)}
function start(opts){const qs=select(state,opts);if(!qs.length){alert("Não há revisões vencidas nesta seleção. Continue praticando!");return}session={qs,index:0,chosen:null,options:[],right:0,results:[],mode:opts.mode||"normal",origin:view};load();view="quiz";render();window.scrollTo(0,0)}
function load(){const q=session.qs[session.index];session.chosen=null;session.options=shuffle([q.answer,...q.wrong]);}
function answer(i){if(session.chosen!==null)return;const q=session.qs[session.index];session.chosen=i;const correct=session.options[i]===q.answer;session.right+=Number(correct);session.results.push({q,correct});state.history.push({id:q.id,correct,at:Date.now()});save();render()}
function next(){if(session.index+1===session.qs.length){view="result";render();window.scrollTo(0,0);return}session.index++;load();render();window.scrollTo(0,0)}
function back(){if(view==="quiz"&&session.chosen===null&&session.index>0&&!confirm("Encerrar esta sessão? Respostas anteriores continuam salvas."))return;show(session?.origin||"home")}
function header(){const header=el("header",{class:"top"},[text("span","CADERNO / MAT-02","mark"),text("span",navigator.onLine?"✳ Matemática":"✳ Offline","tag")]);app.append(header)}
function render(){app.replaceChildren();nav.hidden=view==="quiz";nav.style.display=view==="quiz"?"none":"flex";for(const b of nav.querySelectorAll("button"))b.classList.toggle("active",b.dataset.view===view);header();
 if(storageError)app.append(text("p","O armazenamento local não está disponível. Exporte seu progresso antes de sair.","error"));
 if(view==="home")home();else if(view==="modules")moduleList();else if(view==="module")modulePage();else if(view==="progress")progress();else if(view==="quiz")quiz();else if(view==="result")result();
}
function home(){const x=xp(state),today=state.history.filter(r=>day(r.at)===day()).length;app.append(...title("Toda cabeça pensa.","Um exercício de cada vez."));
 const hero=el("section",{class:"hero"},[text("small","META DE HOJE","mark"),text("h2",today+" / "+state.goal+" questões"),bar(today/state.goal*100),row(text("span","Nível "+(Math.floor(x/100)+1)+" · "+x+" XP","pencil"),text("span",streak(state)+" dias","pencil"))]);app.append(hero);
 app.append(text("h2","Exercício avulso","section"),el("div",{class:"stack"},levels.map((l,i)=>btn(["↗  ","≈  ","✳  "][i]+l+"  ·  "+["1–2 min","3–5 min","5–15 min"][i],()=>start({level:i+1}),["green","yellow","red"][i]))));
 app.append(text("h2","Sessões intercaladas","section"),el("div",{class:"split"},[10,20,30].map((n,i)=>el("button",{onclick:()=>start({count:n}),class:["green","yellow","blue"][i]},[text("strong",n),text("span",["Rápida","Padrão","Intensiva"][i])]))));
 const due=select(state,{mode:"review",count:bank.length}).length;app.append(card(row(text("h3","Revisão inteligente"),text("span",due+" pendentes","tag")),text("p",due?"Retome os conhecimentos no momento certo.":"Nada vencido por enquanto.","muted"),btn("Revisar",()=>start({mode:"review",count:10}),"full subtle")));
 app.append(btn("Explorar todos os módulos →",()=>show("modules"),"full subtle"),text("p",bank.length+" questões • "+modules.length+" módulos","footer-note"));
}
function moduleList(){app.append(...title("Seu caderno","Todos os módulos estão disponíveis."));for(let i=0;i<modules.length;i++){const n=i+1,s=stats(state,n);app.append(el("button",{class:"module",onclick:()=>{filter=n;view="module";render();window.scrollTo(0,0)}},[el("div",{},[text("small","M"+String(n).padStart(2,"0")+(n===2?" · RECOMENDADO":n>=8?" · UNIVERSITÁRIO":"")),text("strong",modules[i]),text("small",s.unique+"/"+moduleSizes[i]+" questões vistas")]),text("span","→")]))}}
function modulePage(){const s=stats(state,filter);app.append(btn("← Módulos",()=>show("modules"),"back"),text("p","M"+String(filter).padStart(2,"0"),"muted"),text("h1",modules[filter-1]),card(row(stat(s.total,"Respondidas"),stat(s.right,"Acertos"),stat(s.unique+"/"+moduleSizes[filter-1],"Questões vistas"))));app.append(text("h2","Avulso","section"),el("div",{class:"stack"},levels.map((l,i)=>btn(l,()=>start({level:i+1,mod:filter}),["green","yellow","red"][i]))),text("h2","Treino intercalado","section"),btn("10 questões deste módulo",()=>start({mod:filter,count:10}),"full primary"),text("p","Para sessões de 20 ou 30 questões, use o modo geral.","muted"))}
function questionTable({caption,headers,rows}){
 const head=el("tr",{},headers.map(label=>el("th",{scope:"col",text:label})));
 const body=rows.map(cells=>el("tr",{},cells.map((cell,i)=>i===0?el("th",{scope:"row",text:cell}):text("td",cell))));
 return el("table",{class:"question-table"},[text("caption",caption),el("thead",{},[head]),el("tbody",{},body)]);
}
function quiz(){
 const q=session.qs[session.index],i=session.index;
 const prompt=card(text("p",q.question,"question"));
 if(q.table)prompt.append(questionTable(q.table));
 if(q.figure)prompt.append(el("img",{class:"question-figure",src:q.figure.src,alt:q.figure.alt}));
 app.append(row(btn("← Sair",back,"back"),text("span",(i+1)+" / "+session.qs.length,"tag")),bar((i+1)/session.qs.length*100),text("p",modules[q.module-1]+" · "+levels[q.level-1],"muted"),prompt);
 const answers=el("div",{class:"stack"});
 session.options.forEach((value,j)=>{
  let cls="answer";
  if(session.chosen!==null){if(value===q.answer)cls+=" correct";else if(j===session.chosen)cls+=" incorrect"}
  const b=el("button",{class:cls,onclick:()=>answer(j),type:"button"},[text("span","ABCDE"[j],"letter"),text("span",value)]);
  b.disabled=session.chosen!==null;
  answers.append(b);
 });
 app.append(answers);
 if(session.chosen===null)return;
 const good=session.options[session.chosen]===q.answer;
 app.append(text("div",good?"✓ Acertou! +"+(5+q.level*5)+" XP":"✗ Alternativa correta: "+q.answer+" · +2 XP","feedback "+(good?"green":"red")));
 if(!good)app.append(card(text("h3","Como resolver"),el("ol",{class:"solution-steps"},q.solution.map(step=>text("li",step)))));
 if(q.source){
  const {exam,year,stage,book,number,url}=q.source;
  app.append(el("p",{class:"muted"},["Questão autoral baseada em ",el("a",{href:url,target:"_blank",rel:"noopener noreferrer",text:`${exam} ${year} · ${stage} · ${book} · questão ${number} (prova oficial)`})]));
 }
 app.append(btn(i===session.qs.length-1?"Concluir":"Próxima questão →",next,"full primary"));
}
function result(){app.append(...title("Feito!","Mais um treino para a cabeça."),card(row(stat(session.right+"/"+session.qs.length,"Acertos"),stat(Math.round(session.right/session.qs.length*100)+"%","Desempenho"),stat("+"+session.results.reduce((a,r)=>a+(r.correct?5+5*r.q.level:2),0),"XP")),bar(session.right/session.qs.length*100)),btn("Voltar ao início",()=>show("home"),"full primary"),btn("Ver progresso",()=>show("progress"),"full subtle"))}
function progress(){const s=stats(state),x=xp(state),st=streak(state);app.append(...title("Seu progresso","Acertos não equivalem a domínio consolidado."),card(row(text("h2","Nível "+(Math.floor(x/100)+1)),text("span",x+" XP","tag")),bar(x%100),text("small",(100-x%100)+" XP para o próximo nível"),row(stat(s.total,"Respostas"),stat(s.total?Math.round(100*s.right/s.total)+"%":"—","Acertos"),stat(st+" dias","Sequência"))));
 const achievements=[[s.total>=1,"✦ Primeira questão"],[s.total>=10,"✦ Dez tentativas"],[s.right>=25,"✦ 25 acertos"],[s.unique>=50,"✦ Explorador"],[st>=3,"✦ Três dias"],[state.history.some(r=>r.correct&&byId.get(r.id).level===3),"✦ Desafio vencido"]];
 app.append(card(text("h3","Conquistas"),el("div",{class:"badge-line"},achievements.map(([yes,label])=>text("span",label,"badge"+(yes?"":" locked"))))));
 const perf=card(text("h3","Por categoria"));for(let i=0;i<modules.length;i++){const t=stats(state,i+1);perf.append(row(text("span",modules[i]),text("small",t.total?t.right+"/"+t.total:"Sem dados")),bar(t.total?100*t.right/t.total:0));if(t.total>=3&&t.right/t.total<.6)perf.append(text("small","Reforço recomendado","error"))}app.append(perf);
 const goal=el("input",{type:"number",min:"1",max:"50",value:String(state.goal),id:"goal"});app.append(card(text("h3","Configurações"),el("label",{class:"field",for:"goal"},[text("span","Meta diária de questões"),goal]),btn("Salvar meta",()=>{const value=Number(goal.value);if(!Number.isInteger(value)||value<1||value>50){alert("Escolha um número entre 1 e 50.");return}state.goal=value;save();render()},"full"),text("p","Seu progresso é armazenado neste dispositivo.","muted"),el("div",{class:"stack"},[btn("Exportar backup",exportData,"full subtle"),btn("Importar backup",()=>document.querySelector("#import").click(),"full subtle")])));}
function exportData(){const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob),a=el("a",{href:url,download:"caderno-backup-"+day()+".json"});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000)}
document.querySelector("#import").addEventListener("change",async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>10000000)throw Error("Arquivo muito grande.");const restored=validate(JSON.parse(await file.text()));if(confirm("Substituir o progresso local por "+restored.history.length+" respostas do backup?")){state=restored;save();render()}}catch(err){alert(err.message)}finally{e.target.value=""}});
nav.addEventListener("click",e=>{const b=e.target.closest("button[data-view]");if(b)show(b.dataset.view)});
window.addEventListener("online",render);window.addEventListener("offline",render);
if("serviceWorker" in navigator&&location.protocol!=="file:")navigator.serviceWorker.register("./sw.js").catch(()=>console.warn("Não foi possível ativar o modo offline."));
render();
})();
