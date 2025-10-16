
// Simple state + utils
const $ = (s, r=document)=>r.querySelector(s);
const $$ = (s, r=document)=>Array.from(r.querySelectorAll(s));
const store = {
  get(k, d){ try{ return JSON.parse(localStorage.getItem(k)) ?? d }catch(e){ return d } },
  set(k, v){ localStorage.setItem(k, JSON.stringify(v)) },
  push(k, v){ const arr = this.get(k, []); arr.push(v); this.set(k, arr) }
};

// Demo seed data (user roles: student/parent/admin)
const SEED = {
  users: [
    {id:"u1", name:"Estudiante Demo", role:"student", email:"estudiante@demo.cl", parent:"p1"},
    {id:"p1", name:"Apoderada Demo", role:"parent", email:"apoderada@demo.cl", child:"u1"},
    {id:"a1", name:"Admin Demo", role:"admin", email:"admin@plataforma.cl"}
  ],
  progress: [
    {user:"u1", subject:"Lenguaje", percent: 42},
    {user:"u1", subject:"Matemática", percent: 55},
    {user:"u1", subject:"Ciencias", percent: 38},
    {user:"u1", subject:"Historia", percent: 61},
    {user:"u1", subject:"Inglés", percent: 20}
  ],
  plans:[
    {id:"basic", name:"Plan Inicial – Prepara tu Examen", price:69000, perks:["Acceso plataforma","Quizzes","Simulacros x2 por asignatura","Modo offline"]},
    {id:"media", name:"Plan Media – Rinde con Éxito", price:119000, perks:["Todo lo del Inicial","2 tutorías grupales por asignatura","Plan semanal","Canal de dudas"]},
    {id:"premium", name:"Plan Premium – Tutor Personalizado", price:249000, perks:["Todo lo del Media","6 tutorías en vivo","Seguimiento 1:1","Informe a apoderados"]}
  ]
};

function seed(){
  if(!store.get("users")) store.set("users", SEED.users);
  if(!store.get("progress")) store.set("progress", SEED.progress);
  if(!store.get("plans")) store.set("plans", SEED.plans);
}
seed();

// Auth mock
function loginAs(role){
  const user = store.get("users", []).find(u=>u.role===role);
  if(user){ store.set("session", {user}); toast(`Conectado como ${user.name} (${role})`); location.href = role==="student"?"/students/index.html": role==="parent"?"/parents/index.html":"/admin/index.html"; }
}
function logout(){ localStorage.removeItem("session"); toast("Sesión cerrada"); location.href="/index.html" }
function current(){ return store.get("session")?.user }

// UI helpers
function toast(msg){
  const t = $(".toast");
  if(!t) return;
  t.textContent = msg;
  t.style.display = "block";
  setTimeout(()=>t.style.display="none", 2200);
}

function renderProgress(el, data){
  el.innerHTML = "";
  data.forEach(row=>{
    const item = document.createElement("div");
    item.className = "card";
    item.innerHTML = `<h3>📘 ${row.subject}</h3>
      <div class="progress" aria-label="Progreso ${row.subject}"><i style="width:${row.percent}%"></i></div>
      <p style="margin-top:8px">${row.percent}% completado</p>`;
    el.appendChild(item);
  });
}

// Export CSV (admin)
function exportCSV(){
  const rows = store.get("progress", []);
  const header = ["usuario","asignatura","progreso"];
  const lines = [header.join(",")].concat(rows.map(r=>[r.user,r.subject,r.percent].join(",")));
  const blob = new Blob([lines.join("\n")], {type:"text/csv"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "progreso_estudiantes.csv";
  a.click();
}

// Accessibility toggles
function applyAccessibility(){
  const hc = store.get("acc_high_contrast", false);
  const font = store.get("acc_dyslexia", false);
  document.body.style.filter = hc ? "contrast(1.15) saturate(1.1)" : "";
  document.body.style.letterSpacing = font ? "0.4px" : "";
  document.body.style.fontFamily = font ? "Atkinson Hyperlegible, Arial, sans-serif" : "";
}
function toggleAcc(key){ store.set(key, !store.get(key, false)); applyAccessibility(); }

document.addEventListener("DOMContentLoaded", ()=>{
  applyAccessibility();
  // register SW
  if('serviceWorker' in navigator){
    navigator.serviceWorker.register('/assets/js/service-worker.js');
  }
});
