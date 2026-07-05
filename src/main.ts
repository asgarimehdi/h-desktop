import { Webview, SizeHint } from "jsr:@webview/webview@0.9.0";
import { join } from "https://deno.land/std/path/mod.ts";

const API = Deno.env.get("API_BASE_URL") || "http://h-dashboard.test/api";
const tmpDir = Deno.env.get("TEMP") || Deno.env.get("TMP") || "C:\\Windows\\Temp";
const htmlPath = join(tmpDir, "h-dashboard.html");

const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
<meta charset="UTF-8">
<style>
*{margin:0;padding:0;box-sizing:border-box}
body{font-family:system-ui,-apple-system,'Segoe UI','Tahoma',sans-serif;background:#0f0f15;color:#e0e0e8;height:100vh;overflow:hidden;display:flex;flex-direction:column;direction:rtl}

/* ── Login ── */
#login{display:flex;align-items:center;justify-content:center;height:100vh;background:linear-gradient(135deg,#0f0f15,#1a1a2e)}
.login-box{background:#1a1a24;border:1px solid #2a2a38;border-radius:12px;padding:32px;width:320px;text-align:center}
.login-box h2{color:#a78bfa;margin-bottom:20px;font-size:18px}
.login-box input{width:100%;background:#0f0f15;border:1px solid #2a2a38;border-radius:6px;padding:10px 14px;color:#e0e0e8;font-size:14px;margin-bottom:12px;outline:0;text-align:right}
.login-box input:focus{border-color:#a78bfa}
.login-box button{width:100%;background:#a78bfa;border:none;border-radius:6px;padding:10px;color:#fff;font-size:14px;font-weight:600;cursor:pointer}
.login-box button:hover{background:#8b6fe0}
.login-box .error{color:#f87171;font-size:12px;margin-top:8px;display:none}

/* ── App shell ── */
#app{display:none;flex-direction:column;height:100vh}
.topbar{background:#1a1a24;padding:10px 20px;display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid #2a2a38;flex-shrink:0}
.topbar h1{font-size:15px;font-weight:600;color:#a78bfa;letter-spacing:1px}
.topbar .user-info{font-size:12px;color:#888;display:flex;align-items:center;gap:12px}
.topbar .user-info .name{color:#ccc}
.topbar .logout{background:none;border:1px solid #2a2a38;color:#888;padding:4px 12px;border-radius:4px;cursor:pointer;font-size:11px}
.topbar .logout:hover{border-color:#f87171;color:#f87171}

/* ── Legend ── */
.legend{display:flex;flex-wrap:wrap;gap:12px;padding:8px 16px;border-bottom:1px solid #2a2a38;flex-shrink:0}
.legend-item{display:flex;align-items:center;gap:6px;font-size:12px;color:#aaa}
.legend-dot{width:10px;height:10px;border-radius:50%}

/* ── Calendar Header ── */
.cal-toolbar{display:flex;align-items:center;justify-content:space-between;padding:10px 16px;border-bottom:1px solid #2a2a38;flex-shrink:0}
.cal-nav{display:flex;align-items:center;gap:8px}
.cal-nav button{background:none;border:1px solid #2a2a38;color:#888;width:30px;height:30px;border-radius:6px;cursor:pointer;font-size:16px}
.cal-nav button:hover{border-color:#a78bfa;color:#a78bfa}
.cal-title{font-size:16px;font-weight:700;color:#fff}
.cal-today{background:#a78bfa;border:none;border-radius:6px;padding:5px 16px;color:#fff;font-size:12px;font-weight:600;cursor:pointer}
.cal-today:hover{background:#8b6fe0}
.view-tabs{display:flex;gap:4px}
.view-tab{background:none;border:1px solid #2a2a38;color:#888;padding:5px 14px;border-radius:6px;cursor:pointer;font-size:12px}
.view-tab.active{background:#a78bfa;border-color:#a78bfa;color:#fff}
.view-tab:hover:not(.active){border-color:#a78bfa;color:#a78bfa}

/* ── Month View ── */
#month-view{flex:1;display:flex;flex-direction:column;overflow:hidden}
.month-grid{display:grid;grid-template-columns:repeat(7,1fr);flex:1;overflow:hidden}
.month-header{background:#1a1a24;border-bottom:1px solid #2a2a38;padding:6px 0;text-align:center;font-size:11px;color:#666;font-weight:600}
.month-cell{border-bottom:1px solid #2a2a38;border-left:1px solid #2a2a38;padding:4px;min-height:0;overflow-y:auto;cursor:pointer;display:flex;flex-direction:column}
.month-cell:hover{background:rgba(167,139,250,0.05)}
.month-cell:nth-child(7n+1){border-left:none}
.month-cell .date-num{font-size:11px;color:#888;text-align:center;padding:2px 0}
.month-cell.today .date-num{background:#a78bfa;color:#fff;border-radius:50%;width:22px;height:22px;display:flex;align-items:center;justify-content:center;margin:0 auto}
.month-cell.other-month .date-num{color:#333}
.month-event{font-size:10px;padding:2px 4px;border-radius:3px;margin:1px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;cursor:pointer;color:#fff;display:flex;align-items:center;gap:3px}
.month-event.pending{background:#3b82f6}
.month-event.completed{background:#10b981}
.month-event svg{width:10px;height:10px;flex-shrink:0}

/* ── Week/Day View ── */
#week-view,#day-view{flex:1;display:flex;flex-direction:column;overflow:hidden}
.time-header{display:grid;background:#1a1a24;border-bottom:1px solid #2a2a38;flex-shrink:0}
.time-header.day-header{grid-template-columns:1fr}
.time-header.week-header{grid-template-columns:60px repeat(7,1fr)}
.time-header .th{padding:6px 4px;text-align:center;font-size:11px;color:#888;border-left:1px solid #2a2a38}
.time-header .th:first-child{border-left:none}
.time-header .th .day-name{font-weight:600}
.time-header .th .day-num{font-size:13px;color:#e0e0e8}
.time-header .th.today .day-num{color:#a78bfa}
.time-grid{flex:1;overflow-y:auto}
.time-row{display:grid;min-height:48px;border-bottom:1px solid #1a1a24}
.time-row.day-row{grid-template-columns:1fr}
.time-row.week-row{grid-template-columns:60px repeat(7,1fr)}
.time-row .time-label{font-size:10px;color:#555;padding:2px 6px;text-align:center;border-left:1px solid #2a2a38;display:flex;align-items:flex-start;justify-content:center}
.time-row .time-label:first-child{border-left:none}
.time-row .time-slot{border-left:1px solid #2a2a38;padding:2px;min-height:48px;cursor:pointer;position:relative}
.time-row .time-slot:first-child{border-left:none}
.time-row .time-slot:hover{background:rgba(167,139,250,0.03)}
.time-event{font-size:10px;padding:3px 5px;border-radius:3px;margin:1px 0;color:#fff;cursor:pointer;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.time-event.pending{background:#3b82f6}
.time-event.completed{background:#10b981}
.time-event svg{width:10px;height:10px;vertical-align:middle}

/* ── Modal ── */
.modal-overlay{position:fixed;inset:0;background:rgba(0,0,0,0.6);z-index:100;display:none;align-items:center;justify-content:center}
.modal-overlay.show{display:flex}
.modal-box{background:#1a1a24;border:1px solid #2a2a38;border-radius:12px;padding:24px;width:400px;max-width:95vw}
.modal-box h3{color:#a78bfa;margin-bottom:16px;font-size:16px}
.modal-box label{font-size:12px;color:#888;display:block;margin-bottom:4px;margin-top:12px}
.modal-box input[type=text],.modal-box input[type=time]{width:100%;background:#0f0f15;border:1px solid #2a2a38;border-radius:6px;padding:8px 12px;color:#e0e0e8;font-size:13px;outline:0}
.modal-box input:focus{border-color:#a78bfa}
.modal-row{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.toggle-row{display:flex;align-items:center;gap:8px;margin-top:14px}
.toggle-row label{margin:0}
.toggle-switch{position:relative;width:36px;height:20px;cursor:pointer}
.toggle-switch input{opacity:0;width:0;height:0}
.toggle-switch .slider{position:absolute;inset:0;background:#333;border-radius:20px;transition:.2s}
.toggle-switch .slider:before{content:'';position:absolute;width:14px;height:14px;border-radius:50%;background:#888;top:3px;right:3px;transition:.2s}
.toggle-switch input:checked+.slider{background:#10b981}
.toggle-switch input:checked+.slider:before{transform:translateX(-16px);background:#fff}
.modal-actions{display:flex;justify-content:flex-start;gap:8px;margin-top:20px;flex-direction:row-reverse}
.btn{padding:7px 18px;border-radius:6px;border:none;cursor:pointer;font-size:13px;font-weight:600}
.btn-primary{background:#a78bfa;color:#fff}.btn-primary:hover{background:#8b6fe0}
.btn-danger{background:#f87171;color:#fff}.btn-danger:hover{background:#dc2626}
.btn-ghost{background:none;color:#888;border:1px solid #2a2a38}.btn-ghost:hover{border-color:#a78bfa;color:#a78bfa}
.empty{color:#444;font-size:12px;text-align:center;padding:40px 0}
</style>
</head>
<body>

<!-- ════════ LOGIN ════════ -->
<div id="login">
  <div class="login-box">
    <h2>H-DASHBOARD</h2>
    <input id="lCode" placeholder="کد ملی" autofocus>
    <input id="lPass" type="password" placeholder="رمز عبور">
    <div class="error" id="lErr"></div>
    <button id="loginBtn" onclick="doLogin()">ورود</button>
  </div>
</div>

<!-- ════════ APP ════════ -->
<div id="app">
  <div class="topbar">
    <h1>H-DASHBOARD</h1>
    <div class="user-info">
      <span class="name" id="userName">\u2014</span>
      <button class="logout" onclick="doLogout()">خروج</button>
    </div>
  </div>

  <div class="legend">
    <div class="legend-item"><div class="legend-dot" style="background:#3b82f6"></div>وظیفه در انتظار</div>
    <div class="legend-item"><div class="legend-dot" style="background:#10b981"></div>وظیفه انجام شده</div>
  </div>

  <div class="cal-toolbar">
    <div class="cal-nav">
      <button onclick="navMonth(-1)">&#8250;</button>
      <span class="cal-title" id="calTitle"></span>
      <button onclick="navMonth(1)">&#8249;</button>
      <button class="cal-today" onclick="goToday()">امروز</button>
    </div>
    <div class="view-tabs">
      <button class="view-tab active" data-view="month" onclick="switchView('month')">ماهانه</button>
      <button class="view-tab" data-view="week" onclick="switchView('week')">هفتگی</button>
      <button class="view-tab" data-view="day" onclick="switchView('day')">روزانه</button>
    </div>
  </div>

  <div id="month-view"></div>
  <div id="week-view" style="display:none"></div>
  <div id="day-view" style="display:none"></div>
</div>

<!-- ════════ MODAL ════════ -->
<div class="modal-overlay" id="modal">
  <div class="modal-box">
    <h3 id="modalTitle">جزئیات تسک</h3>
    <label>عنوان فعالیت</label>
    <input type="text" id="mTitle" placeholder="مثلاً: جلسه فنی">
    <label>تاریخ و ساعت شروع</label>
    <div class="modal-row">
      <input type="text" id="mStartDate" placeholder="YYYY/MM/DD">
      <input type="time" id="mStartTime" value="09:00">
    </div>
    <label>تاریخ و ساعت پایان</label>
    <div class="modal-row">
      <input type="text" id="mEndDate" placeholder="YYYY/MM/DD">
      <input type="time" id="mEndTime" value="10:00">
    </div>
    <div class="toggle-row">
      <label class="toggle-switch"><input type="checkbox" id="mCompleted"><span class="slider"></span></label>
      <label style="margin:0;font-size:13px;color:#e0e0e8">انجام شده</label>
    </div>
    <div class="modal-actions">
      <button class="btn btn-danger" id="mDeleteBtn" style="display:none" onclick="deleteTodo()">حذف</button>
      <button class="btn btn-ghost" onclick="closeModal()">لغو</button>
      <button class="btn btn-primary" onclick="saveTodo()">ذخیره</button>
    </div>
  </div>
</div>

<script>
/* ═══════════════════════════════════════
   CONSTANTS & STATE
   ═══════════════════════════════════════ */
var API_BASE='__APIURL__';
var authToken=localStorage.getItem('h_token')||'';

var jalaliMonthNames=['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
var dayNames=['شنبه','یکشنبه','دوشنبه','سه\u200cشنبه','چهارشنبه','پنج\u200cشنبه','جمعه'];

var currentView='month';
var currentYear,currentMonth,currentDay; // Gregorian, 0-based month
var todos={}; // keyed by 'YYYY-MM-DD'
var editingId=null;
var allTodos=[];

/* ═══════════════════════════════════════
   JALALI CONVERSION (Gregorian → Jalali)
   ═══════════════════════════════════════ */
function g2j(gy,gm,gd){
  function gdN(y,m,d){var y0=y-1;var c=[0,0,31,59,90,120,151,181,212,243,273,304,334];var n=c[m]+d;if(m>2&&((y%4===0&&y%100!==0)||y%400===0))n++;return 365*y0+Math.floor(y0/4)-Math.floor(y0/100)+Math.floor(y0/400)+n;}
  var ep=gdN(622,3,22);var df=gdN(gy,gm,gd)-ep;
  function isL(y){var r=y%33;return r===0||r===4||r===8||r===12||r===16||r===20||r===24||r===27;}
  var jy=1,rem=df;
  while(true){var yl=isL(jy)?366:365;if(rem<yl)break;rem-=yl;jy++;}
  var jm,jd;
  if(rem<186){jm=Math.floor(rem/31)+1;jd=(rem%31)+1;}
  else{var r2=rem-186;if(r2<150){jm=Math.floor(r2/30)+7;jd=(r2%30)+1;}else{jm=12;jd=r2-150+1;}}
  return{y:jy,m:jm,d:jd};
}
function j2g(jy,jm,jd){
  function gdN(y,m,d){var y0=y-1;var c=[0,0,31,59,90,120,151,181,212,243,273,304,334];var n=c[m]+d;if(m>2&&((y%4===0&&y%100!==0)||y%400===0))n++;return 365*y0+Math.floor(y0/4)-Math.floor(y0/100)+Math.floor(y0/400)+n;}
  function isL(y){var r=y%33;return r===0||r===4||r===8||r===12||r===16||r===20||r===24||r===27;}
  var td=0;for(var y=1;y<jy;y++)td+=isL(y)?366:365;
  td+=(jm<=6)?((jm-1)*31+jd-1):(186+(jm-7)*30+jd-1);
  var ep=gdN(622,3,22);var gdn=ep+td;
  var gy=Math.floor(gdn/365.2422)-4716+1;
  while(gdN(gy+1,1,1)<=gdn)gy++;while(gdN(gy,1,1)>gdn)gy--;
  var off=gdn-gdN(gy,1,1);
  var ig=(gy%4===0&&gy%100!==0)||gy%400===0;
  var ml=[31,ig?29:28,31,30,31,30,31,31,30,31,30,31];
  var gm=0;while(gm<11&&off>=ml[gm]){off-=ml[gm];gm++;}
  return{y:gy,m:gm+1,d:off+1};
}

function toJalaliStr(dateStr){
  if(!dateStr)return '';
  var parts=dateStr.substring(0,10).split('-');
  if(parts.length<3)return '';
  var j=g2j(parseInt(parts[0]),parseInt(parts[1]),parseInt(parts[2]));
  return j.y+'/'+String(j.m).padStart(2,'0')+'/'+String(j.d).padStart(2,'0');
}

function jalaliToGregorian(jalaliStr){
  // jalaliStr: 'YYYY/MM/DD'
  var parts=jalaliStr.split('/');
  if(parts.length<3)return null;
  var g=j2g(parseInt(parts[0]),parseInt(parts[1]),parseInt(parts[2]));
  return g.y+'-'+String(g.m).padStart(2,'0')+'-'+String(g.d).padStart(2,'0');
}

/* ═══════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════ */
function dk(d){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function eq(a,b){return a.getFullYear()===b.getFullYear()&&a.getMonth()===b.getMonth()&&a.getDate()===b.getDate();}
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
function pad2(n){return String(n).padStart(2,'0');}
function getWeekStart(d){
  var day=d.getDay(); // 0=Sun
  var diff=(day+1)%7; // shift so Sat=0
  var s=new Date(d); s.setDate(s.getDate()-diff);
  return s;
}

function svgCheck(){return '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';}
function svgCircle(){return '<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>';}

/* ═══════════════════════════════════════
   API (direct fetch — no bridge)
   ═══════════════════════════════════════ */
async function api(method,path,body){
  var opts={method:method,headers:{"Content-Type":"application/json","Accept":"application/json"}};
  if(authToken)opts.headers["Authorization"]="Bearer "+authToken;
  if(body!==undefined)opts.body=JSON.stringify(body);
  var resp=await fetch(API_BASE+path,opts);
  return resp;
}

/* ═══════════════════════════════════════
   LOGIN / LOGOUT
   ═══════════════════════════════════════ */
async function doLogin(){
  var code=document.getElementById('lCode').value.trim();
  var pass=document.getElementById('lPass').value;
  if(!code||!pass)return;
  var errEl=document.getElementById('lErr');errEl.style.display='none';
  document.getElementById('loginBtn').textContent='در حال ورود...';
  try{
    var resp=await api('POST','/login',{n_code:code,password:pass});
    var res=await resp.json();
    if(res.token){
      authToken=res.token;localStorage.setItem('h_token',res.token);
      startApp();return;
    }
    errEl.textContent=res.message||'کد ملی یا رمز اشتباه است';errEl.style.display='block';
  }catch(e){errEl.textContent='خطا: '+e.message;errEl.style.display='block';}
  document.getElementById('loginBtn').textContent='ورود';
}
function doLogout(){
  authToken='';localStorage.removeItem('h_token');
  document.getElementById('app').style.display='none';
  document.getElementById('login').style.display='flex';
  document.getElementById('lPass').value='';
}
document.getElementById('lCode').addEventListener('keydown',function(e){if(e.key==='Enter')document.getElementById('lPass').focus()});
document.getElementById('lPass').addEventListener('keydown',function(e){if(e.key==='Enter')doLogin()});

/* ═══════════════════════════════════════
   START APP
   ═══════════════════════════════════════ */
async function startApp(){
  document.getElementById('login').style.display='none';
  document.getElementById('app').style.display='flex';
  var now=new Date();
  currentYear=now.getFullYear();currentMonth=now.getMonth();currentDay=now.getDate();
  try{
    var resp=await api('GET','/me');
    var u=await resp.json();
    document.getElementById('userName').textContent=u.name||u.n_code||'User';
  }catch(e){}
  await loadTodos();
  render();
}

/* ═══════════════════════════════════════
   NAVIGATION
   ═══════════════════════════════════════ */
function navMonth(dir){
  if(currentView==='month'){
    currentMonth+=dir;
    if(currentMonth>11){currentMonth=0;currentYear++;}
    if(currentMonth<0){currentMonth=11;currentYear--;}
  }else if(currentView==='week'){
    currentDay+=dir*7;
    var nd=new Date(currentYear,currentMonth,currentDay);
    currentYear=nd.getFullYear();currentMonth=nd.getMonth();currentDay=nd.getDate();
  }else{
    currentDay+=dir;
    var nd2=new Date(currentYear,currentMonth,currentDay);
    currentYear=nd2.getFullYear();currentMonth=nd2.getMonth();currentDay=nd2.getDate();
  }
  loadTodos().then(function(){render();});
}
function goToday(){
  var n=new Date();
  currentYear=n.getFullYear();currentMonth=n.getMonth();currentDay=n.getDate();
  loadTodos().then(function(){render();});
}
function switchView(v){
  currentView=v;
  document.querySelectorAll('.view-tab').forEach(function(t){t.classList.toggle('active',t.dataset.view===v);});
  document.getElementById('month-view').style.display=v==='month'?'flex':'none';
  document.getElementById('week-view').style.display=v==='week'?'flex':'none';
  document.getElementById('day-view').style.display=v==='day'?'flex':'none';
  render();
}

/* ═══════════════════════════════════════
   LOAD TODOS
   ═══════════════════════════════════════ */
async function loadTodos(){
  var y=currentYear, m=currentMonth+1;
  try{
    var resp=await api('GET','/todos?month='+m+'&year='+y+'&per_page=200');
    var res=await resp.json();
    allTodos=res.data||[];
    todos={};
    allTodos.forEach(function(t){
      var key=(t.start_at||'').substring(0,10);
      if(key){if(!todos[key])todos[key]=[];todos[key].push(t);}
    });
  }catch(e){}
}

/* ═══════════════════════════════════════
   MAIN RENDER
   ═══════════════════════════════════════ */
function render(){
  var jd=g2j(currentYear,currentMonth+1,1);
  var monthName=jalaliMonthNames[jd.m-1];
  document.getElementById('calTitle').textContent=monthName+' '+jd.y;
  if(currentView==='month')renderMonth();
  else if(currentView==='week')renderWeek();
  else renderDay();
}

/* ── Month View ── */
function renderMonth(){
  var y=currentYear,m=currentMonth;
  var first=new Date(y,m,1);
  var firstDow=(first.getDay()+1)%7; // Sat=0
  var daysInMonth=new Date(y,m+1,0).getDate();
  var daysInPrev=new Date(y,m,0).getDate();
  var today=new Date();
  var html='';
  // Header row
  for(var i=0;i<7;i++){html+='<div class="month-header">'+dayNames[i]+'</div>';}
  // Previous month padding
  for(var i=0;i<firstDow;i++){
    var d=daysInPrev-firstDow+i+1;
    html+='<div class="month-cell other-month" onclick="pickDay('+prevMonth(y,m)+','+d+')">';
    html+='<div class="date-num">'+d+'</div></div>';
  }
  // Current month days
  for(var d=1;d<=daysInMonth;d++){
    var dt=new Date(y,m,d);
    var key=dk(dt);
    var isToday=eq(dt,today);
    var cls='month-cell'+(isToday?' today':'');
    html+='<div class="'+cls+'" onclick="pickDay('+y+','+m+','+d+')">';
    html+='<div class="date-num">'+d+'</div>';
    var dayList=todos[key]||[];
    dayList.sort(function(a,b){return (a.is_completed===b.is_completed?0:a.is_completed?1:-1);});
    dayList.slice(0,4).forEach(function(t){
      var cls2=t.is_completed?'completed':'pending';
      var icon=t.is_completed?svgCheck():svgCircle();
      var time=(t.start_at||'').substring(11,16);
      html+='<div class="month-event '+cls2+'" title="'+esc(t.title)+'"><span onclick="event.stopPropagation();toggleComplete('+t.id+')" style="cursor:pointer">'+icon+'</span> <span onclick="event.stopPropagation();openEditModal('+t.id+')" style="cursor:pointer">'+time+' '+esc(t.title)+'</span></div>';
    });
    if(dayList.length>4){html+='<div style="font-size:9px;color:#666;text-align:center">+'+(dayList.length-4)+'</div>';}
    html+='</div>';
  }
  // Next month padding
  var totalCells=firstDow+daysInMonth;
  var rem=totalCells%7;
  if(rem>0){
    var nextCount=7-rem;
    for(var i=1;i<=nextCount;i++){
      html+='<div class="month-cell other-month" onclick="pickDay('+nextMonth(y,m)+','+i+')">';
      html+='<div class="date-num">'+i+'</div></div>';
    }
  }
  document.getElementById('month-view').innerHTML='<div class="month-grid">'+html+'</div>';
}
function prevMonth(y,m){return m===0?{y:y-1,m:11}:{y:y,m:m-1};}
function nextMonth(y,m){return m===11?{y:y+1,m:0}:{y:y,m:m+1};}

function pickDay(y,m,d){
  currentYear=y;currentMonth=m;currentDay=d;
  switchView('day');
  document.querySelectorAll('.view-tab').forEach(function(t){t.classList.toggle('active',t.dataset.view==='day');});
}

/* ── Week View ── */
function renderWeek(){
  var start=getWeekStart(new Date(currentYear,currentMonth,currentDay));
  var today=new Date();
  var html='<div class="time-header week-header"><div class="th"></div>';
  for(var i=0;i<7;i++){
    var dt=new Date(start);dt.setDate(dt.getDate()+i);
    var isToday=eq(dt,today);
    html+='<div class="th'+(isToday?' today':'')+'"><div class="day-name">'+dayNames[i]+'</div><div class="day-num">'+dt.getDate()+'</div></div>';
  }
  html+='</div><div class="time-grid">';
  for(var h=0;h<24;h++){
    html+='<div class="time-row week-row">';
    html+='<div class="time-label">'+pad2(h)+':00</div>';
    for(var i=0;i<7;i++){
      var dt=new Date(start);dt.setDate(dt.getDate()+i);
      var key=dk(dt);
      var dayList=todos[key]||[];
      var slotTodos=dayList.filter(function(t){var th=(t.start_at||'').substring(11,13);return parseInt(th)===h;});
      html+='<div class="time-slot" onclick="openCreateModal(\\''+key+'T'+pad2(h)+':00:00\')">';
      slotTodos.forEach(function(t){
        var cls=t.is_completed?'completed':'pending';
        var icon=t.is_completed?svgCheck():svgCircle();
        var time=(t.start_at||'').substring(11,16);
        html+='<div class="time-event '+cls+'" title="'+esc(t.title)+'"><span onclick="event.stopPropagation();toggleComplete('+t.id+')" style="cursor:pointer">'+icon+'</span> <span onclick="event.stopPropagation();openEditModal('+t.id+')" style="cursor:pointer">'+time+' '+esc(t.title)+'</span></div>';
      });
      html+='</div>';
    }
    html+='</div>';
  }
  html+='</div>';
  document.getElementById('week-view').innerHTML=html;
}

/* ── Day View ── */
function renderDay(){
  var dt=new Date(currentYear,currentMonth,currentDay);
  var today=new Date();
  var isToday=eq(dt,today);
  var key=dk(dt);
  var jd=g2j(currentYear,currentMonth+1,currentDay);
  var dayList=todos[key]||[];
  var html='<div class="time-header day-header">';
  html+='<div class="th'+(isToday?' today':'')+'"><div class="day-name">'+dayNames[(dt.getDay()+1)%7]+'</div><div class="day-num">'+jd.d+' '+jalaliMonthNames[jd.m-1]+'</div></div>';
  html+='</div><div class="time-grid">';
  for(var h=0;h<24;h++){
    html+='<div class="time-row day-row">';
    html+='<div class="time-label">'+pad2(h)+':00</div>';
    var slotTodos=dayList.filter(function(t){var th=(t.start_at||'').substring(11,13);return parseInt(th)===h;});
    html+='<div class="time-slot" onclick="openCreateModal(\\''+key+'T'+pad2(h)+':00:00\')">';
    slotTodos.forEach(function(t){
      var cls=t.is_completed?'completed':'pending';
      var icon=t.is_completed?svgCheck():svgCircle();
      var time=(t.start_at||'').substring(11,16);
      html+='<div class="time-event '+cls+'" title="'+esc(t.title)+'"><span onclick="event.stopPropagation();toggleComplete('+t.id+')" style="cursor:pointer">'+icon+'</span> <span onclick="event.stopPropagation();openEditModal('+t.id+')" style="cursor:pointer">'+time+' '+esc(t.title)+'</span></div>';
    });
    html+='</div></div>';
  }
  html+='</div>';
  document.getElementById('day-view').innerHTML=html;
}

/* ═══════════════════════════════════════
   MODAL — CREATE / EDIT
   ═══════════════════════════════════════ */
function openCreateModal(isoStart){
  editingId=null;
  document.getElementById('modalTitle').textContent='تسک جدید';
  document.getElementById('mTitle').value='';
  document.getElementById('mCompleted').checked=false;
  document.getElementById('mDeleteBtn').style.display='none';
  if(isoStart){
    var dt=new Date(isoStart);
    document.getElementById('mStartDate').value=toJalaliStr(dk(dt));
    document.getElementById('mStartTime').value=pad2(dt.getHours())+':'+pad2(dt.getMinutes());
    var end=new Date(dt);end.setHours(end.getHours()+1);
    document.getElementById('mEndDate').value=toJalaliStr(dk(end));
    document.getElementById('mEndTime').value=pad2(end.getHours())+':'+pad2(end.getMinutes());
  }else{
    var now=new Date();
    document.getElementById('mStartDate').value=toJalaliStr(dk(now));
    document.getElementById('mStartTime').value=pad2(now.getHours())+':00';
    var end2=new Date(now);end2.setHours(end2.getHours()+1);
    document.getElementById('mEndDate').value=toJalaliStr(dk(end2));
    document.getElementById('mEndTime').value=pad2(end2.getHours())+':00';
  }
  document.getElementById('modal').classList.add('show');
}

async function openEditModal(id){
  var todo=allTodos.find(function(t){return t.id===id;});
  if(!todo)return;
  editingId=id;
  document.getElementById('modalTitle').textContent='ویرایش تسک';
  document.getElementById('mTitle').value=todo.title||'';
  document.getElementById('mCompleted').checked=!!todo.is_completed;
  document.getElementById('mDeleteBtn').style.display='inline-block';
  if(todo.start_at){
    var d=new Date(todo.start_at);
    document.getElementById('mStartDate').value=toJalaliStr(dk(d));
    document.getElementById('mStartTime').value=(todo.start_at||'').substring(11,16);
  }
  if(todo.end_at){
    var d2=new Date(todo.end_at);
    document.getElementById('mEndDate').value=toJalaliStr(dk(d2));
    document.getElementById('mEndTime').value=(todo.end_at||'').substring(11,16);
  }else{
    document.getElementById('mEndDate').value='';
    document.getElementById('mEndTime').value='';
  }
  document.getElementById('modal').classList.add('show');
}

function closeModal(){document.getElementById('modal').classList.remove('show');}

async function saveTodo(){
  var title=document.getElementById('mTitle').value.trim();
  if(!title){alert('عنوان را وارد کنید');return;}
  var startJalali=document.getElementById('mStartDate').value.trim();
  var startTime=document.getElementById('mStartTime').value||'00:00';
  var endJalali=document.getElementById('mEndDate').value.trim();
  var endTime=document.getElementById('mEndTime').value||'00:00';
  var startG=jalaliToGregorian(startJalali);
  if(!startG){alert('تاریخ شروع نامعتبر است');return;}
  var start_at=startG+'T'+startTime+':00';
  var end_at=null;
  if(endJalali){
    var endG=jalaliToGregorian(endJalali);
    if(endG)end_at=endG+'T'+endTime+':00';
  }
  var body={title:title,start_at:start_at,end_at:end_at,is_completed:document.getElementById('mCompleted').checked};
  try{
    if(editingId){
      await api('PUT','/todos/'+editingId,body);
    }else{
      await api('POST','/todos',body);
    }
    closeModal();
    await loadTodos();
    render();
  }catch(e){alert('خطا: '+e.message);}
}

async function toggleComplete(id){try{await api('POST','/todos/'+id+'/toggle-complete');}catch(e){}await loadTodos();render();}
async function deleteTodo(){
  if(!editingId)return;
  if(!confirm('مطمئنی؟'))return;
  try{
    await api('DELETE','/todos/'+editingId);
    closeModal();
    await loadTodos();
    render();
  }catch(e){alert('خطا: '+e.message);}
}

/* ═══════════════════════════════════════
   AUTO-START if token exists
   ═══════════════════════════════════════ */
if(authToken){
  startApp().catch(function(){});
}
</script>
</body>
</html>`;

// Inject the real API URL into the HTML
const finalHtml = html.replace("__APIURL__", API);

// Write HTML to temp file
await Deno.writeTextFile(htmlPath, finalHtml);
console.log("HTML: " + htmlPath);
console.log("API: " + API);

// --- Native window ---
const wv = new Webview(true);
wv.title = "H-Dashboard";
wv.size = { width: 1100, height: 750, hint: SizeHint.NONE };

wv.navigate("file:///" + htmlPath.replace(/\\/g, "/"));
wv.run();
