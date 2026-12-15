const groups = [
 {title:"1. Organização e limpeza interna",tasks:["Tirar os lixos","Arrumar as camas","Organizar os quartos","Passar aspirador nos quartos","Arrumar a sala","Arrumar a cortina da sala","Guardar as coisas da mesa da copa","Lavar a louça","Passar aspirador na sala, copa e cozinha","Passar pano na casa","Limpar o quartinho","Organizar tudo para deixar livre para a reforma"]},
 {title:"2. Limpeza externa",tasks:["Lavar o telhado","Esvaziar e lavar as caixas de água","Limpar o mato do quintal","Lavar o quintal","Lavar os muros","Lavar as paredes da casa","Lavar os corredores","Lavar o portal"]},
 {title:"3. Portão e pintura",tasks:["Lixar o portão onde escorreu, preparando para nova pintura","Pintar o portão","Comprar números para a casa","Pintar a parte externa da casa com as tintas que já temos"]},
 {title:"4. Após a reforma da garagem",tasks:["Pintar a casa com a tinta definitiva após a reforma da garagem"]}
];
const storageKey = "tarefas-casa-progresso-v1";
let completed = {};
try { completed = JSON.parse(localStorage.getItem(storageKey) || "{}") || {}; } catch {}
const root = document.getElementById("sections");
const allTasks = groups.flatMap(g=>g.tasks);
function save(){ localStorage.setItem(storageKey,JSON.stringify(completed)); updateProgress(); }
function updateProgress(){
 const done = allTasks.filter(t=>completed[t]).length;
 const pct = Math.round(done/allTasks.length*100);
 document.getElementById("percent").textContent=pct+"%";
 document.getElementById("bar").style.width=pct+"%";
 document.getElementById("summary").textContent=`${done} de ${allTasks.length} tarefas concluídas`;
 document.querySelectorAll("section").forEach((el,i)=>{
  const n=groups[i].tasks.filter(t=>completed[t]).length;
  el.querySelector(".count").textContent=`${n} de ${groups[i].tasks.length} concluídas`;
 });
}
groups.forEach((group,i)=>{
 const section=document.createElement("section");
 const h=document.createElement("h2"); h.textContent=group.title; section.append(h);
 const count=document.createElement("div"); count.className="count"; section.append(count);
 group.tasks.forEach(task=>{
  const label=document.createElement("label"); label.className="task"+(completed[task]?" done":"");
  const input=document.createElement("input"); input.type="checkbox"; input.checked=!!completed[task];
  const span=document.createElement("span"); span.textContent=task;
  input.addEventListener("change",()=>{completed[task]=input.checked;label.classList.toggle("done",input.checked);save();});
  label.append(input,span);section.append(label);
 });
 root.append(section);
});
document.getElementById("reset").addEventListener("click",()=>{
 if(confirm("Deseja desmarcar todas as tarefas?")){completed={};save();root.querySelectorAll('input[type="checkbox"]').forEach(c=>c.checked=false);root.querySelectorAll(".task").forEach(l=>l.classList.remove("done"));}
});
updateProgress();
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
