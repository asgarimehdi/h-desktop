import { Webview, SizeHint } from "jsr:@webview/webview@0.9.0";
import { join } from "https://deno.land/std/path/mod.ts";

const API = Deno.env.get("API_BASE_URL") || "http://h-dashboard.test/api";
const tmpDir = Deno.env.get("TEMP") || Deno.env.get("TMP") || "C:\\Windows\\Temp";
const htmlPath = join(tmpDir, "h-dashboard.html");

let _token = "";

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:system-ui,-apple-system,Segoe UI,sans-serif;background:#0f0f15;color:#e0e0e8;height:100vh;overflow:hidden;display:flex;flex-direction:column}
#login{display:flex;align-items:center;justify-content:center;height:100vh;background:linear-gradient(135deg,#0f0f15,#1a1a2e)}
.login-box{background:#1a1a24;border:1px solid #2a2a38;border-radius:12px;padding:32px;width:320px}
.login-box h2{text-align:center;color:#a78bfa;margin-bottom:20px;font-size:18px}
.login-box input{width:100%;background:#0f0f15;border:1px solid #2a2a38;border-radius:6px;padding:10px 14px;color:#e0e0e8;font-size:14px;margin-bottom:12px;outline:0}
.login-box input:focus{border-color:#a78bfa}
.login-box button{width:100%;background:#a78bfa;border:none;border-radius:6px;padding:10px;color:#fff;font-size:14px;font-weight:600;cursor:pointer}
.login-box button:hover{background:#8b6fe0}
.login-box .error{color:#f87171;font-size:12px;text-align:center;margin-top:8px;display:none}
#app{display:none;flex-direction:column;height:100vh}
.topbar{background:#1a1a24;padding:10px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #2a2a38;flex-shrink:0}
.topbar h1{font-size:15px;font-weight:600;color:#a78bfa;letter-spacing:1px}
.topbar .user-info{font-size:12px;color:#888;display:flex;align-items:center;gap:12px}
.topbar .user-info .name{color:#ccc}
.topbar .logout{background:none;border:1px solid #2a2a38;color:#888;padding:4px 12px;border-radius:4px;cursor:pointer;font-size:11px}
.topbar .logout:hover{border-color:#f87171;color:#f87171}
.main{flex:1;display:flex;overflow:hidden}
.cal{width:280px;flex-shrink:0;padding:14px;border-right:1px solid #2a2a38;display:flex;flex-direction:column}
.cal-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.cal-header .month{font-size:14px;font-weight:600;color:#fff}
.cal-header button{background:none;border:1px solid #2a2a38;color:#888;width:26px;height:26px;border-radius:6px;cursor:pointer;font-size:14px}
.cal-header button:hover{border-color:#a78bfa;color:#a78bfa}
.cal-grid{display:grid;grid-template-columns:repeat(7,1fr);gap:2px;text-align:center}
.cal-grid .dh{font-size:9px;color:#555;padding:3px 0;text-transform:uppercase}
.cal-grid .day{font-size:11px;padding:7px 0;border-radius:5px;cursor:pointer;color:#ccc}
.cal-grid .day:hover{background:#222230}
.cal-grid .day.today{background:#2d2156;color:#a78bfa;font-weight:700}
.cal-grid .day.selected{background:#a78bfa;color:#fff;font-weight:700}
.cal-grid .day.other{color:#333}
.cal-grid .day.has-dot::after{content:'';display:block;width:4px;height:4px;background:#34d399;border-radius:50%;margin:2px auto 0}
.cal-grid .day.has-overdue::after{background:#f87171}
.events{flex:1;padding:14px;display:flex;flex-direction:column;overflow:hidden}
.events-header{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px;flex-shrink:0}
.events-header h2{font-size:13px;text-transform:uppercase;letter-spacing:1px;color:#888}
.events-header .date-label{font-size:12px;color:#a78bfa}
#events-list{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:6px}
.event-card{background:#1a1a24;border:1px solid #2a2a38;border-radius:8px;padding:10px 12px;display:flex;align-items:flex-start;gap:10px;transition:.15s}
.event-card:hover{border-color:#3a3a50}
.event-card.done .title{text-decoration:line-through;color:#555}
.event-card input[type=checkbox]{accent-color:#34d399;width:16px;height:16px;margin-top:2px;flex-shrink:0;cursor:pointer}
.event-card .info{flex:1}
.event-card .title{font-size:13px;font-weight:600;color:#e0e0e8}
.event-card .meta{font-size:10px;color:#666;margin-top:3px;display:flex;gap:10px}
.event-card .del{background:none;border:none;color:#444;cursor:pointer;font-size:14px;padding:2px}
.event-card .del:hover{color:#f87171}
.empty-state{color:#444;font-size:12px;text-align:center;padding:40px 0}
.add-row{display:flex;gap:6px;flex-shrink:0;margin-top:8px}
.add-row input{flex:1;background:#0f0f15;border:1px solid #2a2a38;border-radius:6px;padding:7px 10px;color:#e0e0e8;font-size:12px;outline:0}
.add-row input:focus{border-color:#a78bfa}
.add-row button{background:#a78bfa;border:none;border-radius:6px;padding:7px 14px;color:#fff;font-size:12px;font-weight:600;cursor:pointer;white-space:nowrap}
.add-row button:hover{background:#8b6fe0}
.loading{color:#666;font-size:12px;text-align:center;padding:20px}
footer{text-align:center;padding:5px;color:#333;font-size:10px;flex-shrink:0;border-top:1px solid #1a1a24}
</style>
</head>
<body>
<div id="login">
  <div class="login-box">
    <h2>H-DASHBOARD</h2>
    <input id="lCode" placeholder="National Code" autofocus>
    <input id="lPass" type="password" placeholder="Password">
    <div class="error" id="lErr"></div>
    <button id="loginBtn" onclick="doLogin()">Sign In</button>
  </div>
</div>
<div id="app">
  <div class="topbar">
    <h1>H-DASHBOARD</h1>
    <div class="user-info">
      <span class="name" id="userName">\u2014</span>
      <button class="logout" onclick="doLogout()">Logout</button>
    </div>
  </div>
  <div class="main">
    <div class="cal">
      <div class="cal-header">
        <button onclick="nav(-1)">&#8249;</button>
        <span class="month" id="monthLabel"></span>
        <button onclick="nav(1)">&#8250;</button>
      </div>
      <div class="cal-grid" id="calGrid"></div>
    </div>
    <div class="events">
      <div class="events-header">
        <h2>Tasks</h2>
        <span class="date-label" id="dateLabel"></span>
      </div>
      <div id="events-list"><div class="loading">Loading...</div></div>
      <div class="add-row">
        <input id="newTitle" placeholder="New task..." onkeydown="if(event.key==='Enter')addTodo()">
        <button onclick="addTodo()">Add</button>
      </div>
    </div>
  </div>
</div>
<footer>H-Dashboard Desktop v1.0.0</footer>
<script>
var API_BASE='APIURL';
var authToken='';
var D=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var M=['January','February','March','April','May','June','July','August','September','October','November','December'];
var MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
var V=new Date(),S=new Date(),T={};
function dk(d){return d.getFullYear()+'-'+(d.getMonth()+1).toString().padStart(2,'0')+'-'+d.getDate().toString().padStart(2,'0')}
function eq(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate()}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;')}

// --- Direct fetch API calls (no bridge needed) ---
async function apiCall(method,path,body){
  var opts={method:method,headers:{"Content-Type":"application/json","Accept":"application/json"}};
  if(authToken)opts.headers["Authorization"]="Bearer "+authToken;
  if(body)opts.body=JSON.stringify(body);
  var resp=await fetch(API_BASE+path,opts);
  return resp;
}

// --- Login ---
async function doLogin(){
  var code=document.getElementById('lCode').value.trim();
  var pass=document.getElementById('lPass').value;
  if(!code||!pass)return;
  var errEl=document.getElementById('lErr');errEl.style.display='none';
  document.getElementById('loginBtn').textContent='Signing in...';
  try{
    var resp=await apiCall('POST','/login',{n_code:code,password:pass});
    var res=await resp.json();
    if(res.token){
      authToken=res.token;
      startApp();return;
    }
    errEl.textContent=res.message||'Invalid credentials';errEl.style.display='block';
  }catch(e){
    errEl.textContent='Error: '+e.message;errEl.style.display='block';
  }
  document.getElementById('loginBtn').textContent='Sign In';
}
function doLogout(){
  authToken='';
  document.getElementById('app').style.display='none';
  document.getElementById('login').style.display='flex';
  document.getElementById('lPass').value='';
}
document.getElementById('lCode').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('lPass').focus()});
document.getElementById('lPass').addEventListener('keydown',function(e){if(e.key==='Enter')doLogin()});

// --- Start app ---
async function startApp(){
  document.getElementById('login').style.display='none';
  document.getElementById('app').style.display='flex';
  try{
    var resp=await apiCall('GET','/me');
    var u=await resp.json();
    document.getElementById('userName').textContent=u.name||u.n_code||'User';
  }catch(e){}
  renderCal();
  await loadTodos();
}

// --- Calendar ---
function renderCal(){
  var y=V.getFullYear(),m=V.getMonth();
  document.getElementById('monthLabel').textContent=M[m]+' '+y;
  var first=new Date(y,m,1),last=new Date(y,m+1,0);
  var h=D.map(function(d){return '<div class="dh">'+d+'</div>'}).join('');
  for(var i=0;i<first.getDay();i++){var d=new Date(y,m,1-first.getDay()+i);h+='<div class="day other">'+d.getDate()+'</div>'}
  for(var d2=1;d2<=last.getDate();d2++){
    var dt=new Date(y,m,d2),k=dk(dt),isToday=eq(dt,new Date()),isSel=eq(dt,S);
    var dayTodos=T[k]||[];
    var hasPending=dayTodos.some(function(t){return !t.is_completed});
    var hasDone=dayTodos.some(function(t){return t.is_completed});
    var c='day';if(isToday)c+=' today';if(isSel&&!isToday)c+=' selected';
    if(hasPending)c+=' has-overdue';else if(hasDone)c+=' has-dot';
    h+='<div class="'+c+'" onclick="pick('+y+','+m+','+d2+')">'+d2+'</div>';
  }
  document.getElementById('calGrid').innerHTML=h;
}
function nav(d){V.setMonth(V.getMonth()+d);renderCal();loadTodos()}
function pick(y,m,d){S=new Date(y,m,d);renderCal();renderEvents()}

// --- Load todos ---
async function loadTodos(){
  var y=S.getFullYear(),m=S.getMonth()+1;
  try{
    var resp=await apiCall('GET','/todos?month='+m+'&year='+y+'&per_page=100');
    var res=await resp.json();
    var items=res.data||[];
    T={};
    items.forEach(function(t){
      var dk2=(t.start_at||'').slice(0,10);
      if(dk2){if(!T[dk2])T[dk2]=[];T[dk2].push(t);}
    });
  }catch(e){}
  renderCal();renderEvents();
}

// --- Render events ---
function renderEvents(){
  var k=dk(S),list=T[k]||[],el=document.getElementById('events-list');
  document.getElementById('dateLabel').textContent=S.getDate()+' '+MN[S.getMonth()]+' '+S.getFullYear();
  if(!list.length){el.innerHTML='<div class="empty-state">No tasks for this day</div>';return}
  list.sort(function(a,b){return (a.is_completed===b.is_completed?0:a.is_completed?1:-1)});
  el.innerHTML=list.map(function(t){
    return '<div class="event-card'+(t.is_completed?' done':'')+'">'
    +'<input type="checkbox" '+(t.is_completed?'checked':'')+' onchange="toggleTodo('+t.id+')">'
    +'<div class="info"><div class="title">'+esc(t.title)+'</div>'
    +'<div class="meta"><span>'+(t.start_at?t.start_at.slice(11,16):'')+'</span>'
    +(t.end_at?'<span>\u2192 '+t.end_at.slice(11,16)+'</span>':'')
    +'</div></div>'
    +'<button class="del" onclick="delTodo('+t.id+')">&times;</button>'
    +'</div>';
  }).join('');
}

// --- CRUD ---
async function addTodo(){
  var inp=document.getElementById('newTitle'),title=inp.value.trim();
  if(!title)return;
  var dt=dk(S)+'T09:00:00';
  try{await apiCall('POST','/todos',{title:title,start_at:dt});}catch(e){}
  inp.value='';await loadTodos();
}
async function toggleTodo(id){try{await apiCall('POST','/todos/'+id+'/toggle-complete');}catch(e){}await loadTodos()}
async function delTodo(id){try{await apiCall('DELETE','/todos/'+id);}catch(e){}await loadTodos()}
</script>
</body>
</html>`;

// Inject the real API URL into the HTML
const finalHtml = html.replace("APIURL", API);

// Write HTML to temp file
await Deno.writeTextFile(htmlPath, finalHtml);
console.log("HTML: " + htmlPath);
console.log("API: " + API);

// --- Native window ---
const wv = new Webview(true);
wv.title = "H-Dashboard";
wv.size = { width: 900, height: 640, hint: SizeHint.NONE };

wv.navigate("file:///" + htmlPath.replace(/\\/g, "/"));
wv.run();
