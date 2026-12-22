/* ===== 알파토리 모험: 글자별 6단계 (챈트송 → 따라쓰기 → 전래동화 → 퀘스트 → 입 모양 → 거울·우리반 월) ===== */
(function(){
const ADV=/*ADV*/;
const PASS=.2; /* 음성 인식 통과 기준: 20% 이상 */
const PARTS=[
 {id:"song",ic:"🎤",n:"챈트송 따라부르기",s:"Sing Along"},
 {id:"trace",ic:"✍️",n:"따라쓰고 말하기",s:"Trace & Say"},
 {id:"story",ic:"📖",n:"전래동화 책",s:"Story Book"},
 {id:"quest",ic:"🗺️",n:"스토리 퀘스트",s:"Story Quest"},
 {id:"mouth",ic:"👄",n:"입 모양 코치",s:"Mouth Coach"},
 {id:"mirror",ic:"🪞",n:"거울 따라하기",s:"Mirror & Class Wall"}];
const CLN=()=>(U&&U.cls)||(TONE==="k"?"유치부":"초등부");
const clsRec=()=>{G.cr=G.cr||{};return G.cr[CLN()]=G.cr[CLN()]||{pts:0,box:0}};
let AL="A",CL=[],GEN=0;const later=(fn,ms)=>{const g=GEN;return setTimeout(()=>{if(g===GEN)fn()},ms)};
const reg=f=>{CL.push(f);return f};
function advClean(){GEN++;CL.splice(0).forEach(f=>{try{f()}catch(e){}});try{speechSynthesis.cancel()}catch(e){}}
const duck=()=>{window.BGDUCK=true;if(window.bgApply)window.bgApply()};
const _sa=stopAll;stopAll=function(){advClean();window.BGDUCK=false;if(window.bgApply)window.bgApply();return _sa.apply(this,arguments)};

/* ---------- 말하기·듣기 도구 ---------- */
const norm=s=>String(s).toLowerCase().replace(/[^a-z\s]/g," ").replace(/\s+/g," ").trim();
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
function sim(t,h){t=norm(t);h=norm(h);if(!h||!t)return 0;const pool=h.split(" ");let hit=0;const tw=t.split(" ");tw.forEach(w=>{const i=pool.findIndex(x=>x===w||(w.length>3&&lev(x,w)<=1));if(i>=0){hit++;pool.splice(i,1)}});const a=t.replace(/ /g,""),b=h.replace(/ /g,"");return Math.max(hit/tw.length,1-lev(a,b)/Math.max(a.length,b.length))}
const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
function listen(targets,done,ms){
 if(!SRC){done({na:true,score:0,err:"unsupported"});return{stop(){}}}
 const T=[].concat(targets);window.__lastTargets=T;let r,best=0,heard="",fin=false,to=0;
 const end=err=>{if(fin)return;fin=true;clearTimeout(to);try{r.stop()}catch(e){}done({score:best,heard,ok:best>=PASS,err:err||"",na:/not-allowed|service-not|audio-capture|start|unsupported|network|language/.test(err||"")})};
 try{r=new SRC();r.lang="en-US";r.interimResults=true;r.maxAlternatives=3;r.continuous=false}catch(e){done({na:true,score:0,err:"unsupported"});return{stop(){}}}
 r.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)for(let j=0;j<e.results[i].length;j++){const h=e.results[i][j].transcript,sc=Math.max(...T.map(t=>sim(t,h)));if(sc>best){best=sc;heard=h}}if(best>=PASS&&e.results[e.results.length-1].isFinal)end()};
 r.onerror=e=>end(e.error||"error");r.onend=()=>end();to=later(()=>end(),ms||7000);
 try{r.start()}catch(e){end("start")}
 return reg(()=>{fin=true;clearTimeout(to);try{r.abort()}catch(e){}})}
const starsOf=s=>s>=.6?3:s>=.4?2:1;
function tts(t,cb,rate){
 const g0=GEN,f=(()=>{let d=0;return()=>{if(!d){d=1;if(g0===GEN)cb&&cb()}}})();
 if(G.mute){later(f,900);return}
 try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="en-US";u.rate=rate||(TONE==="k"?.72:.88);const v=speechSynthesis.getVoices().find(v=>/en[-_]US/.test(v.lang));if(v)u.voice=v;u.onend=f;u.onerror=f;speechSynthesis.speak(u);const to=later(f,Math.max(3000,t.length*170+1800));reg(()=>clearTimeout(to))}catch(e){later(f,1200)}}
/* 말해 보기 위젯: 자동으로 듣기 시작 → 20% 이상이면 통과, 2번 못 하거나 마이크가 없으면 '넘어가기' */
function speakCheck(el,targets,cb,o){o=o||{};let tries=0,stop=null,done=false;
 const fin=st=>{if(done)return;done=true;if(stop&&stop.stop)try{stop.stop()}catch(e){}cb(st)};
 function ui(msg,cls,btns){el.innerHTML=`<div class="mic ${cls||""}"><div class="mmsg">${msg}</div><div class="mbtns">${btns||""}</div></div>`;
  el.querySelectorAll("[data-mb]").forEach(b=>b.onclick=()=>{const a=b.dataset.mb;if(a==="go")go();else if(a==="skip")fin(0);else if(a==="ok")fin(1)})}
 function go(){tries++;ui(`<span class="rec">🎤</span> ${TONE==="k"?"듣고 있어요! 말해 보세요":"Listening… say it!"}`,"on","");SFX.tick();
  stop=listen(targets,r=>{if(done)return;
   if(r.na){ui(`마이크를 쓸 수 없어요 (${r.err==="unsupported"?"이 브라우저는 음성 인식이 안 돼요":"권한이 필요해요"}).<br>소리 내어 읽은 뒤 눌러요!`,"na",`<button class="btn primary" data-mb="ok">읽었어요 ✓</button>`);return}
   if(r.ok){const st=starsOf(r.score);SFX.ok();ui(`${"⭐".repeat(st)} ${TONE==="k"?"잘했어요!":"Great! "+Math.round(r.score*100)+"%"}`,"good","");later(()=>fin(st),o.delay||900);return}
   SFX.no();ui(r.heard?`“${esc(r.heard)}” 라고 들렸어요. 한 번 더!`:"소리가 잘 안 들렸어요. 한 번 더!","bad",`<button class="btn primary" data-mb="go">🎤 다시 말하기</button>${tries>=2?`<button class="btn" data-mb="skip">넘어가기 ▶</button>`:""}`)},7000)}
 if(o.auto===false)ui(TONE==="k"?"마이크를 눌러 말해 봐요!":"Tap the mic and say it!","",`<button class="btn primary" data-mb="go">🎤 말해 보기</button>`);else later(go,o.wait||250);
 reg(()=>{done=true;if(stop&&stop.stop)try{stop.stop()}catch(e){}})}

/* ---------- 보상 (파트별 + 반별) ---------- */
const adv=L=>(S.adv=S.adv||{})[L]=(S.adv||{})[L]||{};
const doneN=L=>PARTS.filter(p=>adv(L)[p.id]).length;
function finishPart(L,id,stars,next){
 const a=adv(L),first=!a[id];a[id]=Math.max(a[id]||0,Math.max(1,stars));
 const base=first?10:3,bonus=Math.max(0,stars)*5,pts=base+bonus,k=TONE==="k";
 addPts(pts);const c=clsRec(),before=Math.floor(c.pts/100);c.pts+=pts;const opened=Math.floor(c.pts/100)>before;if(opened)c.box++;
 let allDone=false;if(doneN(L)===PARTS.length&&!S.stk[L]){S.stk[L]=1;allDone=true}
 save();gsave();head();if(window.CLOUD&&CLOUD.log)CLOUD.log({k:"adv",L,part:id,stars});
 const pt=PARTS.find(p=>p.id===id),o=$("#ov");o.hidden=false;
 o.innerHTML=`<div class="rwd"><div class="stampbig">${pt.ic}</div><h2>${pt.n} 완료!</h2><div class="rstars">${"⭐".repeat(Math.max(1,stars))}${"☆".repeat(3-Math.max(1,stars))}</div><p>${k?`별 ${first?"⭐ 도장 쾅!":""}`:`+${pts} XP`}${first?" · 첫 도전 보너스":""}</p>
 <div class="clsrw">🏫 <b>${esc(CLN())}</b> 반 점수 +${pts} <div class="bar"><i style="width:${c.pts%100}%"></i></div>${opened?`<div class="boxopen">🎁 우리 반 보물상자가 열렸어요! (${c.box}개)</div>`:`<small>보물상자까지 ${100-c.pts%100}점</small>`}</div>
 <button class="btn primary" id="rOk">${allDone?"스티커 받기 🎉":"계속하기 ▶"}</button></div>`;
 confetti(opened||allDone?200:110);SFX.fan();buzz([50,30,50]);later(()=>say(allDone?"Adventure complete! Great job!":"Great job!"),300);
 $("#rOk").onclick=()=>{o.hidden=true;if(allDone){Q=Q||{};Q.afterPop=()=>(next||hub)();stickerPop(L)}else(next||hub)()}}

/* ---------- 허브: 글자별 6단계 길 ---------- */
function open(L){AL=L||AL;hub()}
function hub(){advClean();view("play");duck();const box=$("#v-play"),k=TONE==="k",d=ADV[AL],a=adv(AL),c=clsRec();
 const chips=ABC.split("").map(L=>`<button class="chip" data-l="${L}" style="background:${COL(L)};${doneN(L)===6?"outline:3px solid #ffcd4a":""}" aria-pressed="${L===AL}">${L}${doneN(L)===6?"✓":""}</button>`).join("");
 box.innerHTML=`<div class="advhub"><div class="advtop"><button class="btn" id="aBack">◀ 홈</button><h2>🚀 알파토리 모험</h2></div>
 <div class="clsbar">🏫 <b>${esc(CLN())}</b> 반 보물상자 <div class="bar"><i style="width:${c.pts%100}%"></i></div><span>${c.pts%100}/100</span><span>🎁 ${c.box}</span></div>
 <div class="chips">${chips}</div>
 <div class="advtitle"><div class="aa" id="aaB">${AL}<i>${AL.toLowerCase()}</i></div><div><b>${esc(d.story.k)}</b><div class="muted">${esc(d.story.t)}</div><div class="muted">${doneN(AL)}/6 단계 완료</div></div></div>
 <div class="advpath">${PARTS.map((p,i)=>{const ok=!!a[p.id],open=i===0||!!a[PARTS[i-1].id]||ok;return `<button class="astep ${ok?"done":""} ${open?"":"lock"}" data-p="${p.id}" ${open?"":"disabled"}><span class="no">${i+1}</span><span class="ic">${open?p.ic:"🔒"}</span><b>${p.n}</b><small>${p.s}</small><span class="st">${ok?"⭐".repeat(a[p.id]):""}</span></button>`}).join("")}</div>
 <p class="muted" style="text-align:center">1번부터 차례로 열려요. 끝낼 때마다 반 점수가 쌓여요!</p></div>`;
 $("#aBack").onclick=()=>{advClean();view("home")};
 box.querySelectorAll(".chip").forEach(b=>b.onclick=()=>{AL=b.dataset.l;S.advL=AL;save();hub();sayLetter(AL)});
 $("#aaB").onclick=()=>sayLetter(AL);
 box.querySelectorAll(".astep").forEach(b=>b.onclick=()=>{const id=b.dataset.p;({song:pSong,trace:pTrace,story:pStory,quest:pQuest,mouth:pMouth,mirror:pMirror})[id](AL)})}
const head2=(L,p,extra)=>`<div class="advtop"><button class="btn" id="aBack">◀ 길로</button><h2>${p.ic} ${L}${L.toLowerCase()} · ${p.n}</h2>${extra||""}</div>`;
const backBtn=()=>{const b=$("#aBack");if(b)b.onclick=hub};

/* ---------- 1) 챈트송: 전체 듣기 → 코러스 한 줄씩 따라부르기 ---------- */
function pSong(L){advClean();duck();const box=$("#v-play"),d=ADV[L],P=PARTS[0];
 const lines=d.verse.concat(d.chorus);
 box.innerHTML=`<div class="advhub">${head2(L,P)}<div class="songstage" id="stage"><div class="songart" id="art"><div class="bigL">${L}<i>${L.toLowerCase()}</i></div><img src="${Q_JUMP}" class="hjump" alt=""></div></div>
 <div class="lyrics" id="lyr">${lines.map((t,i)=>`<div class="ly" data-i="${i}">${esc(t)}</div>`).join("")}</div>
 <div class="pbar"><i id="pb"></i></div><div class="songact" id="sAct"><span class="muted" id="sNote">노래를 끝까지 들어요! 🎧</span></div></div>`;backBtn();
 const ly=[...box.querySelectorAll(".ly")];let ended=false,okAt=0;
 const hi=i=>ly.forEach((e,j)=>e.classList.toggle("on",j===i)),ready=()=>{if(ended)return;ended=true;$("#pb").style.width="100%";hi(-1);$("#sAct").innerHTML=`<button class="btn primary big" id="toSing">🎤 이제 따라 불러요!</button>`;$("#toSing").onclick=()=>sing(L)};
 const tryMedia=cb0=>{let called=0;const cb=x=>{if(called)return;called=1;cb0(x)};const v=document.createElement("video");v.playsInline=true;v.preload="auto";v.className="songvid";let st=0;
  v.onerror=()=>{if(st++)return;const a=new Audio("songs/"+L+".mp3");a.onerror=()=>cb(null);a.oncanplay=()=>cb(a);a.load()};v.oncanplay=()=>{if(!st){st=9;cb(v)}};v.src="songs/"+L+".mp4";v.load()};
 let med=null,tick=0;
 const g0=GEN;tryMedia(m=>{if(g0!==GEN){if(m)try{m.src=""}catch(e){}return}if(!m){$("#sNote").textContent="🎵 노래 파일을 준비하고 있어요. 먼저 선생님 목소리로 들려줄게요!";let i=0;const nx=()=>{if(i>=lines.length)return ready();hi(i);const t=lines[i++];tts(t,()=>later(nx,350),.8)};later(nx,600);return}
  med=m;if(m.tagName==="VIDEO"){$("#art").replaceWith(m);m.controls=false}
  m.volume=Math.min(1,(G.vol===undefined?.7:G.vol)*1.2);
  reg(()=>{try{m.pause();m.src=""}catch(e){}clearInterval(tick)});
  const go=()=>{m.play().then(()=>{tick=setInterval(()=>{if(!m.duration)return;const f=m.currentTime/m.duration;$("#pb").style.width=(f*100)+"%";hi(Math.min(lines.length-1,Math.floor(f*lines.length)))},200)}).catch(()=>{$("#sAct").innerHTML=`<button class="btn primary big" id="pl">▶ 노래 재생</button>`;$("#pl").onclick=()=>{$("#sAct").innerHTML=`<span class="muted">노래를 끝까지 들어요! 🎧</span>`;go()}})};
  m.onended=()=>{clearInterval(tick);ready()};go();
  later(()=>{if(!ended&&!$("#toSing")){const s=document.createElement("button");s.className="btn";s.textContent="바로 따라부르기 ›";s.onclick=()=>{try{m.pause()}catch(e){}clearInterval(tick);sing(L)};$("#sAct").appendChild(s)}},20000)});
}
function sing(L){advClean();duck();const box=$("#v-play"),d=ADV[L],P=PARTS[0],ch=d.chorus.slice(0,6);let i=0,tot=0,n=0;
 const step=()=>{if(i>=ch.length){const avg=n?tot/n:1;return finishPart(L,"song",Math.max(1,Math.round(avg)))}
  const line=ch[i];box.innerHTML=`<div class="advhub">${head2(L,P,`<span class="pill"><small>마디</small>${i+1}/${ch.length}</span>`)}
  <div class="singbox"><img src="${Q_IMG}" class="hq" alt=""><div class="bubble big" id="sb">Listen! 👂</div><div class="singline" id="sl">${esc(line)}</div><div id="mc" class="mcwrap"></div></div></div>`;backBtn();
  later(()=>tts(line,()=>{$("#sb").textContent=TONE==="k"?"이제 너 차례! 🎤":"Your turn! 🎤";$("#sl").classList.add("go");speakCheck($("#mc"),line,st=>{tot+=st;n++;i++;step()},{delay:1000})},.85),400)};
 step()}

/* ---------- 2) 따라쓰기(드래그·터치) + 말하기 ---------- */
function pTrace(L){advClean();duck();const box=$("#v-play"),ws=DATA[L].words,P=PARTS[1];let i=0,tot=0;
 const next=()=>{if(i>=ws.length)return finishPart(L,"trace",Math.max(1,Math.round(tot/ws.length)));
  const w=ws[i],W=720,H=260,txt=w.w;box.innerHTML=`<div class="advhub">${head2(L,P,`<span class="pill"><small>단어</small>${i+1}/${ws.length}</span>`)}
  <div class="tracecard"><img src="${DATA.img[L+"_"+w.w]}" alt="" class="timg" id="timg"><div><div class="tw">${esc(w.w)} <small>${esc(w.ko)}</small></div><div class="muted">손가락이나 마우스로 점선을 따라 칠해요!</div></div></div>
  <div class="canwrap" id="cw"><canvas id="gc" width="${W}" height="${H}"></canvas><canvas id="uc" width="${W}" height="${H}"></canvas></div>
  <div class="meter"><i id="mi"></i><span id="mt">0%</span></div><div id="tm" class="mcwrap"></div><div class="songact"><button class="btn" id="tClr">↺ 지우기</button><button class="btn" id="tHear">🔊 듣기</button></div></div>`;backBtn();
  $("#timg").onclick=$("#tHear").onclick=()=>say(w.w,.7);later(()=>say(w.w,.7),300);
  const gc=$("#gc"),g=gc.getContext("2d"),uc=$("#uc"),u=uc.getContext("2d");
  const fs=Math.min(200,Math.floor(660/(txt.length*.6+.15)));const font=`${fs}px "Jalnan2","Sur",system-ui,sans-serif`;
  const mc=document.createElement("canvas");mc.width=W;mc.height=H;const m=mc.getContext("2d");
  [g,m].forEach(c=>{c.font=font;c.textAlign="center";c.textBaseline="middle"});
  g.fillStyle="#e8f5f2";g.fillText(txt,W/2,H/2+fs*.04);g.setLineDash([9,8]);g.lineWidth=3;g.strokeStyle="#0e6d62";g.strokeText(txt,W/2,H/2+fs*.04);
  m.fillStyle="#000";m.fillText(txt,W/2,H/2+fs*.04);const md=m.getImageData(0,0,W,H).data,pts=[];for(let y=0;y<H;y+=5)for(let x=0;x<W;x+=5)if(md[(y*W+x)*4+3]>128)pts.push((y*W+x)*4+3);
  const lw=Math.max(24,fs*.24);u.lineWidth=lw;u.lineCap=u.lineJoin="round";u.strokeStyle="rgba(255,10,138,.85)";
  let dr=false,last=null,passed=false,tmr=0;
  const pos=e=>{const r=uc.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height]};
  const cov=()=>{const d=u.getImageData(0,0,W,H).data;let h=0;for(const p of pts)if(d[p]>20)h++;return pts.length?h/pts.length:0};
  const chk=()=>{if(passed)return;const c=cov();$("#mi").style.width=Math.min(100,c/.7*100)+"%";$("#mt").textContent=Math.min(100,Math.round(c/.7*100))+"%";
   if(c>=.7){passed=true;SFX.combo(3);confetti(50);$("#mt").textContent="100% ✨";u.fillStyle="rgba(255,10,138,.0)";
    $("#tm").innerHTML="";tts("",null);later(()=>{say(w.w,.7);$("#tm").innerHTML="";later(()=>{$("#cw").classList.add("fin");speakCheck($("#tm"),[w.w,w.s],st=>{tot+=st;i++;next()},{delay:900,wait:1400})},700)},300)}};
  uc.style.touchAction="none";
  uc.onpointerdown=e=>{if(passed)return;dr=true;last=pos(e);try{uc.setPointerCapture(e.pointerId)}catch(x){}u.beginPath();u.moveTo(last[0],last[1]);u.lineTo(last[0]+.1,last[1]);u.stroke();e.preventDefault()};
  uc.onpointermove=e=>{if(!dr||passed)return;const p=pos(e);u.beginPath();u.moveTo(last[0],last[1]);u.lineTo(p[0],p[1]);u.stroke();last=p;if(!tmr)tmr=later(()=>{tmr=0;chk()},160);e.preventDefault()};
  const up=()=>{if(!dr)return;dr=false;chk()};uc.onpointerup=uc.onpointercancel=up;
  $("#tClr").onclick=()=>{if(passed)return;u.clearRect(0,0,W,H);$("#mi").style.width="0";$("#mt").textContent="0%"};
  reg(()=>clearTimeout(tmr))};
 next()}

/* ---------- 3) 전래동화 스토리북: 책장 넘기며 듣기·읽기·쉐도잉 ---------- */
function pStory(L){advClean();duck();const box=$("#v-play"),d=ADV[L].story,P=PARTS[2],pg=d.p;let i=-1,tot=0,cnt=0,busy=false;
 const pageHTML=n=>{if(n<0)return `<div class="cover"><div class="cvL">${L}${L.toLowerCase()}</div><h3>${esc(d.t)}</h3><div class="muted">${esc(d.k)}</div><div class="cvE">${pg[0][0]}</div></div>`;
  const p=pg[n];return `<div class="spage"><div class="scene" style="background:linear-gradient(135deg,${COL(L)}33,#fff8e1)">${p[0]}</div><div class="sen" id="sen">${p[1].split(" ").map(w=>`<span>${esc(w)}</span>`).join(" ")}</div><div class="skor">${esc(p[2])}</div><div class="pgno">${n+1} / ${pg.length}</div></div>`};
 box.innerHTML=`<div class="advhub">${head2(L,P)}<div class="book"><div class="pg under" id="pUnder"></div><div class="pg over" id="pOver"></div></div><div id="sm" class="mcwrap"></div><div class="songact" id="sBtn"></div></div>`;backBtn();
 const under=$("#pUnder"),over=$("#pOver");over.innerHTML=pageHTML(-1);under.innerHTML="";
 const show=()=>{$("#sBtn").innerHTML=`<button class="btn primary big" id="go">${i<0?"📖 책 열기":i+1<pg.length?"다음 장 ▶":"이야기 끝! ▶"}</button>`;$("#go").onclick=flip};
 function flip(){if(busy)return;busy=true;$("#sBtn").innerHTML="";$("#sm").innerHTML="";
  if(i+1>=pg.length){return finishPart(L,"story",Math.max(1,Math.round(tot/Math.max(1,cnt))),()=>pQuest(L))}
  under.innerHTML=pageHTML(i+1);over.classList.add("turn");SFX.pop();
  later(()=>{over.classList.remove("turn");over.innerHTML=under.innerHTML;under.innerHTML="";i++;busy=false;read()},650)}
 function read(){const p=pg[i],sp=[...over.querySelectorAll("#sen span")];let j=0;$("#sm").innerHTML=`<div class="mic"><div class="mmsg">👂 잘 들으며 따라 읽어요</div></div>`;
  const per=(TONE==="k"?620:430);const t=setInterval(()=>{sp.forEach((s,x)=>s.classList.toggle("hl",x===j));j++;if(j>sp.length){clearInterval(t);sp.forEach(s=>s.classList.remove("hl"))}},per);reg(()=>clearInterval(t));
  later(()=>tts(p[1],()=>{clearInterval(t);sp.forEach(s=>s.classList.remove("hl"));$("#sm").innerHTML="";const q=document.createElement("div");$("#sm").appendChild(q);
   const rep=document.createElement("div");rep.className="mmsg";rep.textContent=TONE==="k"?"이제 따라 말해요! 🎤":"Shadowing! Say it after me 🎤";$("#sm").prepend(rep);
   speakCheck(q,p[1],st=>{tot+=st;cnt++;show()},{delay:900,wait:300})},TONE==="k"?.62:.8),500)}
 over.onclick=e=>{const s=e.target.closest("#sen");if(s&&i>=0)tts(pg[i][1],null,.8)};show()}

/* ---------- 4) 스토리 퀘스트 3문제 ---------- */
function pQuest(L){advClean();duck();const box=$("#v-play"),d=ADV[L].story,P=PARTS[3];let i=0,first=0;
 const step=()=>{if(i>=3)return finishPart(L,"quest",first>=3?3:first>=2?2:1);const q=d.q[i];let wrong=0;const opts=shuf([q[1],q[2],q[3]]);
  box.innerHTML=`<div class="advhub">${head2(L,P,`<span class="pill"><small>퀘스트</small>${i+1}/3</span>`)}<div class="questbox"><div class="scn">${d.p[Math.min(4,i+1)][0]}</div><div class="qq" id="qq">${esc(q[0])} 🔊</div><div class="qopts">${opts.map(o=>`<button class="qo" data-a="${esc(o)}">${esc(o)}</button>`).join("")}</div><div class="fbq" id="fbq"></div></div></div>`;backBtn();
  const hear=()=>tts(q[0]+" ",null,.8);later(hear,350);$("#qq").onclick=hear;
  box.querySelectorAll(".qo").forEach(b=>b.onclick=()=>{if(b.disabled)return;if(b.dataset.a===q[1]){box.querySelectorAll(".qo").forEach(x=>x.disabled=true);b.classList.add("ok");SFX.ok();confetti(40);if(!wrong)first++;$("#fbq").textContent=TONE==="k"?"정답이에요! 🎉":"Correct! 🎉";say(q[1],.8);later(()=>{i++;step()},1500)}else{wrong++;b.disabled=true;b.classList.add("no");SFX.no();buzz(60);$("#fbq").textContent=TONE==="k"?"괜찮아요, 다시 골라 봐요!":"Try again!"}})};
 step()}

/* ---------- 5) 입 모양 코치: 선생님 입 보기 × 3 → 따라 읽기 ---------- */
function pMouth(L){advClean();duck();const box=$("#v-play"),m=ADV[L].mouth,P=PARTS[4],words=DATA[L].words.slice(0,3).map(w=>w.w),sndTxt=(typeof SND!=="undefined"&&SND[L])||words.join(", ");let r=0,tot=0;
 const round=()=>{if(r>=3)return finishPart(L,"mouth",Math.max(1,Math.round(tot/3)),()=>pMirror(L));
  box.innerHTML=`<div class="advhub">${head2(L,P,`<span class="pill"><small>선생님과</small>${r+1}/3</span>`)}<div class="mouthstage"><div class="teach"><img src="${Q_IMG}" alt=""><div class="bubble big" id="mbub">${TONE==="k"?"선생님 입을 잘 봐요! 👀":"Watch my mouth! 👀"}</div></div>
  <div class="mbig" id="mbig"></div><div class="mlbl" id="ml"></div><div class="mtip">${esc(m.tip).replace(/\|/g,"<br>")}</div><div id="mc" class="mcwrap"></div></div></div>`;backBtn();
  const big=$("#mbig"),ml=$("#ml");let k=0;
  const nameSeq=()=>{if(k<m.name.length){big.innerHTML=m.name[k];ml.textContent=`이름 ${k+1}/${m.name.length}`;k++;later(nameSeq,750)}else{sayLetter(L);later(soundShow,1300)}};
  const soundShow=()=>{big.innerHTML=m.sound;ml.textContent="소리 /"+(DATA[L].ko_sound||"")+"/";saySound(L);later(turn,2400)};
  const turn=()=>{$("#mbub").textContent=TONE==="k"?"이제 따라 해 봐요! 🎤":"Your turn! 🎤";ml.textContent=`따라 읽기 ${r+1}/3 · ${sndTxt}`;big.classList.add("pulse");
   speakCheck($("#mc"),[L,sndTxt,words[0],words.join(" ")],st=>{tot+=st;r++;round()},{delay:1000,wait:200})};
  big.innerHTML=m.name[0];ml.textContent="이름 1/"+m.name.length;k=1;later(()=>{window.sayLetter&&sayLetter(L);later(()=>{k=1;nameSeq()},900)},500)};
 round()}

/* ---------- 6) 거울 따라하기 + 우리 반 월(녹화) ---------- */
function pMirror(L){advClean();duck();const box=$("#v-play"),m=ADV[L].mouth,P=PARTS[5],ck="alphatory.camok."+TONE+"."+((U&&U.name)||"")+"."+((U&&U.cls)||"");let stream=null,rec=null,chunks=[],blob=null,url="",mine=null;
 reg(()=>{try{rec&&rec.state==="recording"&&rec.stop()}catch(e){}if(stream)stream.getTracks().forEach(t=>t.stop());if(url)URL.revokeObjectURL(url)});
 const can=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder);
 const skip=()=>finishPart(L,"mirror",1);
 function consent(){let ok=false;try{ok=localStorage.getItem(ck)==="1"}catch(e){}
  if(ok&&can)return cam();
  box.innerHTML=`<div class="advhub">${head2(L,P)}<div class="cambox" style="margin:10px auto"><h3>🎥 거울 모드 안내</h3><p>카메라로 내 입 모양을 거울처럼 보면서 선생님 입을 따라 해요. 녹화한 영상(얼굴·목소리)은 <b>이 기기에만</b> 잠깐 보관되고, <b>‘선생님께 올리기’를 직접 누를 때만</b> 선생님께 전송돼요. 다른 곳에 공개하지 않아요.</p>
  ${can?`<label class="camck"><input type="checkbox" id="advCk"> 보호자(또는 본인)가 촬영에 동의해요</label><div class="camact"><button class="btn" id="noCam">카메라 없이 마치기</button><button class="btn primary" id="advCg" disabled>카메라 켜기</button></div>`:`<p class="muted">이 기기에서는 카메라를 쓸 수 없어요. (https 주소 · 최신 크롬/사파리)</p><div class="camact"><button class="btn primary" id="noCam">카메라 없이 마치기</button></div>`}</div></div>`;backBtn();
  $("#noCam").onclick=skip;if(can){$("#advCk").onchange=e=>$("#advCg").disabled=!e.target.checked;$("#advCg").onclick=()=>{try{localStorage.setItem(ck,"1")}catch(e){}cam()}}}
 function cam(){navigator.mediaDevices.getUserMedia({video:{facingMode:"user",width:{ideal:640},height:{ideal:480}},audio:true}).then(s=>{stream=s;mirror()}).catch(()=>{box.innerHTML=`<div class="advhub">${head2(L,P)}<div class="panel"><p>카메라를 켤 수 없었어요. 권한을 허용했는지 확인해 주세요.</p><div class="camact"><button class="btn" id="rt">다시 시도</button><button class="btn primary" id="noCam">카메라 없이 마치기</button></div></div></div>`;backBtn();$("#rt").onclick=consent;$("#noCam").onclick=skip})}
 const mime=()=>["video/webm;codecs=vp8,opus","video/webm","video/mp4"].find(t=>MediaRecorder.isTypeSupported(t))||"";
 function record(sec,onStop){chunks=[];const g=GEN;try{rec=new MediaRecorder(stream,Object.assign({videoBitsPerSecond:500000,audioBitsPerSecond:48000},mime()?{mimeType:mime()}:{}))}catch(e){return onStop(null)}
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};rec.onstop=()=>{if(g!==GEN)return;const b=new Blob(chunks,{type:rec.mimeType||mime()||"video/webm"});onStop(b)};try{rec.start()}catch(e){return onStop(null)}later(()=>{try{rec.state==="recording"&&rec.stop()}catch(e){}},sec*1000)}
 const cueLoop=(big,sec,after)=>{let k=0;const seq=m.name.concat(["__s"]);const t=setInterval(()=>{const c=seq[k%seq.length];big.innerHTML=c==="__s"?m.sound:c;k++},900);reg(()=>clearInterval(t));later(()=>{clearInterval(t);after&&after()},sec*1000)};
 function mirror(){box.innerHTML=`<div class="advhub">${head2(L,P)}<div class="mirror"><div class="mref"><div class="mbig" id="mr"></div><div class="mlbl">선생님 입 👀</div></div><div class="myc"><video id="lv" autoplay muted playsinline></video><div class="cnt" id="cnt"></div><div class="mlbl">내 입 (거울) 🪞</div></div></div>
  <div class="mtip">${esc(m.tip).replace(/\|/g," ")}</div><div class="songact"><button class="btn primary big" id="rc">🔴 녹화하며 따라하기 (8초)</button></div></div>`;backBtn();
  $("#lv").srcObject=stream;$("#mr").innerHTML=m.name[0];cueLoop($("#mr"),9999);
  $("#rc").onclick=()=>{$("#rc").disabled=true;let n=3;const c=$("#cnt");c.textContent=n;const t=setInterval(()=>{n--;c.textContent=n>0?n:"GO!";if(n<0){clearInterval(t);c.textContent="";startRec()}},800);reg(()=>clearInterval(t));
   function startRec(){c.innerHTML="<span class='recdot'>● REC</span>";sayLetter(L);later(()=>saySound(L),1800);record(8,b=>{c.innerHTML="";mine=b;wall()})}}}
 function wall(){if(url)URL.revokeObjectURL(url);url=mine?URL.createObjectURL(mine):"";const cls=CLN(),roster=(G[TONE]||[]).filter(x=>!U.cls||x.cls===U.cls),names=roster.length?roster:[{name:U.name,cls:U.cls}];
  const tiles=names.slice(0,12).map(x=>{const isMe=x.name===U.name;let st="";try{const s=JSON.parse(localStorage.getItem("alphatory_v2_"+TONE+"_"+x.name+"_"+(x.cls||""))||"{}");st=(s.adv&&s.adv[L]&&s.adv[L].mirror)?"✅ 완료":"⏳"}catch(e){}
   return `<div class="wtile ${isMe?"me":""}">${isMe?`<video id="wme" ${url?`src="${url}"`:""} autoplay muted loop playsinline></video>`:`<div class="wav">${esc((x.name||"?")[0])}</div>`}<div class="wnm">${esc(x.name)} ${isMe?"(나)":st}</div></div>`}).join("");
  box.innerHTML=`<div class="advhub">${head2(L,P)}<div class="clsbar">🏫 <b>${esc(cls)}</b> 반 전체 화면</div><div class="wallref"><div class="mbig" id="mr"></div><div class="mlbl">다 같이 마지막 따라하기!</div></div><div class="wall">${tiles}</div>
  <div class="songact"><button class="btn primary big" id="fin">🔴 우리 반 다 같이 마지막 녹화 (6초)</button></div><div id="wmsg" class="muted" style="text-align:center"></div></div>`;backBtn();
  const me=$("#wme");if(me){me.style.transform="scaleX(-1)"}$("#mr").innerHTML=m.sound;
  $("#fin").onclick=()=>{$("#fin").disabled=true;const ws=[...box.querySelectorAll(".wtile")];ws.forEach(t=>t.classList.add("rec"));
   if(me){me.srcObject=stream;me.removeAttribute("src");me.muted=true;me.play&&me.play()}
   sayLetter(L);cueLoop($("#mr"),6);
   record(6,b=>{ws.forEach(t=>t.classList.remove("rec"));blob=b;if(b&&b.size){if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(b)}review()})};
  function review(){const sendable=!!(window.CLOUD&&CLOUD.api&&CLOUD.user&&CLOUD.send);
   $("#wmsg").innerHTML=`${blob&&url?`<video class="revv" src="${url}" controls playsinline></video>`:""}<div class="songact">${sendable?`<button class="btn" id="snd">⬆ 선생님께 올리기</button>`:""}${blob&&url?`<a class="btn" download="mouth_${L}.${/mp4/.test(blob.type)?"mp4":"webm"}" href="${url}">💾 저장</a>`:""}<button class="btn primary big" id="done">완료 ▶</button></div><div id="sm2"></div>`;
   if(sendable)$("#snd").onclick=()=>{$("#snd").disabled=true;$("#sm2").textContent="올리는 중…";CLOUD.send(L,blob).then(ok=>{$("#sm2").textContent=ok?"선생님께 올렸어요! 🎉":"올리지 못했어요. 저장 후 선생님께 보내 주세요.";$("#snd").disabled=false})};
   $("#done").onclick=()=>{if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}finishPart(L,"mirror",3)}}}
 consent()}

/* ---------- 홈에 모험 카드 ---------- */
const _rh=renderHome;renderHome=function(){_rh.apply(this,arguments);const a=$("#v-home .acts");if(!a)return;const c=clsRec(),L=S.advL||(lsOf()[0]||"A");AL=ADV[L]?L:"A";
 const b=document.createElement("button");b.className="act advact";b.style.cssText="background:linear-gradient(135deg,#ff0a8a,#ffcd4a);grid-column:1/-1";
 b.innerHTML=`<span>🚀</span>알파토리 모험 ${AL}${AL.toLowerCase()}<small>챈트송 · 따라쓰기 · 전래동화 · 입 모양 · 🏫 ${esc(CLN())} 반 ${c.pts}점</small>`;b.onclick=()=>open(AL);a.prepend(b)};
window.ADVOPEN=open;
})();
