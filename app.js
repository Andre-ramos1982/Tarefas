const groups = [
 {title:"1. Organização e limpeza interna",tasks:["Tirar os lixos","Arrumar as camas","Organizar os quartos","Passar aspirador nos quartos","Arrumar a sala","Arrumar a cortina da sala","Guardar as coisas da mesa da copa","Lavar a louça","Passar aspirador na sala, copa e cozinha","Passar pano na casa","Limpar o quartinho","Organizar tudo para deixar livre para a reforma"]},
 {title:"2. Limpeza externa",tasks:["Lavar o telhado","Esvaziar e lavar as caixas de água","Limpar o mato do quintal","Lavar o quintal","Lavar os muros","Lavar as paredes da casa","Lavar os corredores","Lavar o portal"]},
 {title:"3. Portão e pintura",tasks:["Lixar o portão onde escorreu, preparando para nova pintura","Pintar o portão","Comprar números para a casa","Pintar a parte externa da casa com as tintas que já temos"]},
 {title:"4. Após a reforma da garagem",tasks:["Pintar a casa com a tinta definitiva após a reforma da garagem"]},
 {title:"5. Outras tarefas",tasks:[]}
];

const progressKey = "tarefas-casa-progresso-v1";
const customKey = "tarefas-casa-personalizadas-v1";
let completed = readJSON(progressKey, {});
let customTasks = readJSON(customKey, []);

function readJSON(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || "null");
    return value === null ? fallback : value;
  } catch { return fallback; }
}
function saveProgress() {
  localStorage.setItem(progressKey, JSON.stringify(completed));
  updateProgress();
}
function saveCustomTasks() {
  localStorage.setItem(customKey, JSON.stringify(customTasks));
}
function taskKey(task) {
  return task.id || "base:" + task.name;
}
function getGroups() {
  return groups.map(group => ({
    title: group.title,
    tasks: group.tasks.map(name => ({name, id:null, custom:false})).concat(
      customTasks.filter(t => t.category === group.title)
    )
  }));
}
function render() {
  const root = document.getElementById("sections");
  root.replaceChildren();
  getGroups().forEach(group => {
    if (!group.tasks.length && group.title === "5. Outras tarefas") return;
    const section = document.createElement("section");
    const heading = document.createElement("h2");
    heading.textContent = group.title;
    section.append(heading);
    const count = document.createElement("div");
    count.className = "count";
    section.append(count);

    group.tasks.forEach(task => {
      const key = taskKey(task);
      const label = document.createElement("label");
      label.className = "task" + (completed[key] ? " done" : "");
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.checked = !!completed[key];
      checkbox.addEventListener("change", () => {
        completed[key] = checkbox.checked;
        label.classList.toggle("done", checkbox.checked);
        saveProgress();
        updateSectionCount(section, group);
      });
      const name = document.createElement("span");
      name.className = "task-name";
      name.textContent = task.name;
      label.append(checkbox, name);

      if (task.custom) {
        const remove = document.createElement("button");
        remove.type = "button";
        remove.className = "delete-task";
        remove.textContent = "Excluir";
        remove.setAttribute("aria-label", "Excluir tarefa " + task.name);
        remove.addEventListener("click", () => {
          if (!confirm('Excluir a tarefa "' + task.name + '"?')) return;
          customTasks = customTasks.filter(item => item.id !== task.id);
          delete completed[key];
          saveCustomTasks();
          saveProgress();
          render();
        });
        label.append(remove);
      }
      section.append(label);
    });
    root.append(section);
    updateSectionCount(section, group);
  });
  updateProgress();
}
function updateSectionCount(section, group) {
  const done = group.tasks.filter(task => completed[taskKey(task)]).length;
  section.querySelector(".count").textContent = `${done} de ${group.tasks.length} concluídas`;
}
function updateProgress() {
  const tasks = getGroups().flatMap(group => group.tasks);
  const done = tasks.filter(task => completed[taskKey(task)]).length;
  const total = tasks.length;
  const pct = total ? Math.round(done / total * 100) : 0;
  document.getElementById("percent").textContent = pct + "%";
  document.getElementById("bar").style.width = pct + "%";
  document.getElementById("summary").textContent = `${done} de ${total} tarefas concluídas`;
  document.querySelectorAll("#sections section").forEach(section => {
    const title = section.querySelector("h2").textContent;
    const group = getGroups().find(item => item.title === title);
    if (group) updateSectionCount(section, group);
  });
}

document.getElementById("add-form").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("task-name");
  const name = input.value.trim();
  const category = document.getElementById("task-category").value;
  if (!name) { input.focus(); return; }
  const duplicate = getGroups().some(group => group.tasks.some(task => task.name.toLocaleLowerCase() === name.toLocaleLowerCase()));
  if (duplicate) {
    alert("Já existe uma tarefa com esse nome. Escolha outro nome.");
    input.focus();
    return;
  }
  customTasks.push({id:"custom-" + Date.now() + "-" + Math.random().toString(36).slice(2,8), name, category, custom:true});
  saveCustomTasks();
  input.value = "";
  render();
  input.focus();
});

document.getElementById("reset").addEventListener("click", () => {
  if (!confirm("Deseja desmarcar todas as tarefas?")) return;
  completed = {};
  saveProgress();
  render();
});

render();
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
