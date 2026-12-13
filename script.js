(function(){
'use strict';
var $=function(s){return document.querySelector(s)};
var HEART='<svg viewBox="0 0 10 9" aria-hidden="true"><path d="M5 8.6C-2.2 4.2 1.4-.6 5 2.1 8.6-.6 12.2 4.2 5 8.6z" fill="#f5d09f"/></svg>';
var SIZE={small:'طبق صغير',large:'طبق كبير',quarter:'ربع كيلو',half:'نص كيلو',kilo:'كيلو'};

/* z = photo zoom (% of opening height), x/y = crop position */
var P=[
 {name:'كنافة نابلسية',cat:'كنافة',img:'4-kunafa-nabulsiya.jpg',z:125,x:50,y:42,
  desc:'شعر كنافة ناعم وجبنة عكاوي مطاطية، بتطلع سخنة على الصينية بالسمنة والقشطة.',
  ing:'شعر كنافة، جبنة عكاوي، سمنة، قشطة',
  pr:[['small',40],['large',60],['quarter',95],['half',190],['kilo',380]]},
 {name:'بورما بالقشطة',cat:'بورما',img:'5-burma-eshta.jpg',z:200,x:50,y:50,
  desc:'بورما ملفوفة بالقشطة، محمّرة من برة بالقشطة الطازة.',
  ing:'بورما، قشطة طازة',
  pr:[['quarter',45],['half',90],['kilo',180]]},
 {name:'أساور عش غراب لوز',cat:'أساور',img:'6-asawer-bolbol.jpg',z:210,x:50,y:50,
  desc:'أساور عش الغراب باللوز، مشربة شربات ومقرمشة.',
  ing:'عش غراب، لوز، شربات',
  pr:[['small',40],['large',60],['quarter',100],['half',200],['kilo',400]]},
 {name:'بقلاوة نوتيلا',cat:'أساور',img:'7-asawer-sett.jpg',z:175,x:50,y:50,
  desc:'أساور بقلاوة محشية نوتيلا، للي بيحبوا الشوكولاتة.',
  ing:'بقلاوة، نوتيلا',
  pr:[['small',40],['quarter',60],['half',125],['kilo',250]]},
 {name:'جلاش بالقشطة',cat:'جلاش',img:'8-baklava-asabe.jpg',z:125,x:34,y:50,
  desc:'جلاش رقيق محشو قشطة طازة، طري من جوه ومقرمش من برة.',
  ing:'جلاش رقيق، قشطة طازة',
  pr:[['small',40],['quarter',60],['half',125],['kilo',250]]}
];
var N=P.length;
function pad(n){return (n<10?'0':'')+n}
function minPrice(p){return Math.min.apply(null,p.pr.map(function(a){return a[1]}))}
function priceOf(pi,key){var a=P[pi].pr;for(var i=0;i<a.length;i++)if(a[i][0]===key)return a[i][1];return 0}
function hasSize(pi,key){return P[pi].pr.some(function(a){return a[0]===key})}

/* aspect ratios for exact fly-crop */
var AR={};
['img1','img2','img3','img4','img5'].forEach(function(f){var im=new Image();im.onload=function(){AR[f+'.webp']=im.naturalWidth/im.naturalHeight};im.src=f+'.webp'});

var MQ=matchMedia('(max-width:820px),(max-aspect-ratio:4/5)');
var RMQ=matchMedia('(prefers-reduced-motion: reduce)');
function dur(ms){return RMQ.matches?0:ms}
function sleep(ms){return new Promise(function(r){setTimeout(r,dur(ms))})}
function fade(el,v,ms,delay,ease){
  ms=dur(ms);delay=dur(delay||0);
  el.style.transition=(ms||delay)?('opacity '+ms+'ms '+(ease||'ease-out')+' '+delay+'ms'):'none';
  el.style.opacity=v;
}

/* ---------- build ---------- */
function nicInner(i,glow){
  var p=P[i];
  return '<span class="wood"></span><span class="open" style="background-image:url('+p.img+');background-size:auto '+p.z+'%;background-position:'+p.x+'% '+p.y+'%"></span>'+(glow?'<span class="glow"></span>':'');
}
function labelHTML(i){
  var p=P[i];
  return '<b>'+p.name+'</b><span class="r">'+HEART+'<span>من '+minPrice(p)+' ج.م</span></span>';
}
var Dk={cam:$('#cam'),base:$('#base'),frame:$('#frame'),nic:[],glow:[],label:[],hit:[]};
var M={cam:$('#mcam'),wall:$('#mwall'),nic:[],glow:[],label:[],refl:[],pos:[]};
var W0=144,H0=430,GAP=20,LEFT0=74;
function nx(i){var T=N*W0+(N-1)*GAP,X0=(1440-T)/2;return X0+(N-1-i)*(W0+GAP)}

(function build(){
  var nich=$('#niches'),ui=$('#ui'),rf=$('#rf');
  for(var i=0;i<N;i++){
    var x=nx(i);
    var pos='left:calc(var(--u)*'+x+');top:calc(var(--u)*155);width:calc(var(--u)*'+W0+');height:calc(var(--u)*'+H0+')';
    var d=document.createElement('div');d.className='nic';d.style.cssText=pos;d.innerHTML=nicInner(i,true);
    nich.appendChild(d);Dk.nic.push(d);Dk.glow.push(d.querySelector('.glow'));
    var r=document.createElement('div');r.className='nic';r.style.cssText='left:calc(var(--u)*'+x+');top:0;width:calc(var(--u)*'+W0+');height:calc(var(--u)*'+H0+')';r.innerHTML=nicInner(i,false);
    rf.appendChild(r);
    var h=document.createElement('button');h.type='button';h.className='hit';h.style.cssText=pos;
    h.setAttribute('aria-label',P[i].name+'، من '+minPrice(P[i])+' ج.م');
    ui.appendChild(h);Dk.hit.push(h);
    var l=document.createElement('div');l.className='label';
    l.style.left='calc(var(--u)*'+(x+W0/2)+')';l.innerHTML=labelHTML(i);
    ui.appendChild(l);Dk.label.push(l);
  }
  for(var j=0;j<N;j++){
    var t=document.createElement('button');t.type='button';t.className='nic tile';t.innerHTML=nicInner(j,true);
    t.setAttribute('aria-label',P[j].name+'، من '+minPrice(P[j])+' ج.م');
    M.cam.appendChild(t);M.nic.push(t);M.glow.push(t.querySelector('.glow'));
    var ml=document.createElement('div');ml.className='mlabel';ml.innerHTML=labelHTML(j);
    M.cam.appendChild(ml);M.label.push(ml);
  }
  [5,6,7].forEach(function(j){
    if(j<6||j>=N)return;
    var rr=document.createElement('div');rr.className='refl';
    rr.innerHTML='<div class="nic">'+nicInner(j,false)+'</div>';
    M.cam.appendChild(rr);M.refl.push(rr);rr._idx=j;
  });
})();

function layoutPhone(){
  var W=innerWidth,H=innerHeight,p=Math.min(W/390,H/844);
  var tw=96*p,th=150*p,gap=14*p,rg=30*p,y=96*p;
  var rows=[];for(var q=0;q<N;q+=3)rows.push(P.map(function(_,i){return i}).slice(q,q+3));
  M.pos=[];
  rows.forEach(function(r,ri){
    var total=r.length*tw+(r.length-1)*gap,x0=(W-total)/2;
    r.forEach(function(idx,j){
      var x=x0+(r.length-1-j)*(tw+gap);
      var t=M.nic[idx];
      t.style.left=x+'px';t.style.top=y+'px';t.style.width=tw+'px';t.style.height=th+'px';t.style.setProperty('--k',(tw/144)+'px');
      M.pos[idx]={x:x,y:y,w:tw,h:th};
      var l=M.label[idx];l.style.left=(x+tw/2)+'px';l.style.top=(y+th+4*p)+'px';
      M.refl.forEach(function(rr){
        if(rr._idx===idx){
          rr.style.left=x+'px';rr.style.top=(y+th+2*p)+'px';rr.style.width=tw+'px';rr.style.height=th+'px';
          rr.firstChild.style.setProperty('--k',(tw/144)+'px');
        }
      });
    });
    y+=th+rg;
  });
}

/* ---------- state ---------- */
var layout=MQ.matches;
var st='shelf',cur=-1;
var IDENT={tx:0,ty:0,s:1};
var camT=IDENT;
var sel={};
var shade=$('#shade'),copy=$('#copy'),hint=$('#hint'),panel=$('#panel');
var groups=[].slice.call(panel.querySelectorAll('.g'));
var CLEAR='brightness(1) blur(0px)',DIM='brightness(.34) blur(1.6px)',MIDO='brightness(.7) blur(5px)',MIDB='brightness(.7) blur(4px)',PULSE='brightness(.55) blur(5px)';
var EO='cubic-bezier(.55,0,.22,1)',EB='cubic-bezier(.5,0,.3,1)';
function A(){return layout?M:Dk}
function tf(t){return 'translate('+t.tx+'px,'+t.ty+'px) scale('+t.s+')'}
function dimEls(excl){
  if(layout)return [M.wall].concat(M.nic.filter(function(_,j){return j!==excl}),M.refl);
  return [Dk.base].concat(Dk.nic.filter(function(_,j){return j!==excl}));
}
function kf(el,frames,ms,ease){return el.animate(frames,{duration:dur(ms),easing:ease})}
function nicRect0(i){
  if(!layout){
    var f=Dk.frame.getBoundingClientRect(),u=f.width/1440;
    return {x:f.left+nx(i)*u,y:f.top+155*u,w:W0*u,h:H0*u,ox:f.left,oy:f.top};
  }
  var t=M.pos[i];return {x:t.x,y:t.y,w:t.w,h:t.h,ox:0,oy:0};
}
function target(i){
  var r=nicRect0(i),W=innerWidth,H=innerHeight,S,X,Y;
  if(!layout){S=Math.min(.278*W/r.w,.9*H/r.h);X=.49*W;Y=.505*H}
  else{S=Math.min(.74*W/r.w,.5*H/r.h);X=.5*W;Y=.31*H}
  var cx=r.x+r.w/2,cy=r.y+r.h/2;
  return {s:S,tx:X-r.ox-(cx-r.ox)*S,ty:Y-r.oy-(cy-r.oy)*S};
}
function moveCam(to,ms,ease){
  var el=A().cam,from=tf(camT);
  camT=to;el.style.transform=tf(to);
  if(!dur(ms))return Promise.resolve();
  return el.animate([{transform:from},{transform:tf(to)}],{duration:ms,easing:ease}).finished.catch(function(){});
}

/* ---------- panel ---------- */
function curSize(i){var k=sel[i];return hasSize(i,k)?k:P[i].pr[0][0]}
function renderPrice(i){
  var k=curSize(i);
  $('#pprice').textContent=priceOf(i,k)+' ج.م';
  $('#psize').textContent='· '+SIZE[k];
  [].forEach.call($('#chips').children,function(c){c.setAttribute('aria-pressed',c.dataset.s===k?'true':'false')});
}
function fillPanel(i){
  var p=P[i],w=p.name.split(' '),last=w.pop();
  $('#pn').innerHTML=w.join(' ')+' <em>'+last+'</em>';
  $('#pd').textContent=p.desc;
  var first=SIZE[p.pr[0][0]],lastS=SIZE[p.pr[p.pr.length-1][0]];
  $('#prows').innerHTML='<div class="row"><dt>الحجم</dt><dd>من '+first+' إلى '+lastS+'</dd></div><div class="row"><dt>المكونات</dt><dd>'+p.ing+'</dd></div>';
  $('#chips').innerHTML=p.pr.map(function(a){return '<button type="button" class="chip" data-s="'+a[0]+'" aria-pressed="false">'+SIZE[a[0]]+' · '+a[1]+' ج.م</button>'}).join('');
  renderPrice(i);
}
$('#chips').addEventListener('click',function(e){
  var b=e.target.closest('.chip');if(!b||cur<0)return;
  sel[cur]=b.dataset.s;renderPrice(cur);
});
function groupsOut(ms){
  groups.forEach(function(g){g.style.transition='opacity '+dur(ms)+'ms ease';g.style.opacity=0});
}
async function stagger(){
  var last;
  groups.forEach(function(g,k){
    g.style.transition='none';g.style.opacity=1;
    last=g.animate([{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'translateY(0)'}],{duration:dur(420),delay:dur(130*k),easing:'ease-out',fill:'backwards'});
  });
  await last.finished.catch(function(){});
}

/* ---------- hover ---------- */
function hov(i){
  if(layout||st!=='shelf')return;
  Dk.glow.forEach(function(g,j){fade(g,j===i?.85:0,250)});
  Dk.label.forEach(function(l,j){fade(l,j===i?1:0,250)});
}
Dk.hit.forEach(function(h,i){
  h.addEventListener('mouseenter',function(){hov(i)});
  h.addEventListener('focus',function(){hov(i)});
  h.addEventListener('mouseleave',function(){hov(-1)});
  h.addEventListener('blur',function(){hov(-1)});
  h.addEventListener('click',function(){open(i)});
});
M.nic.forEach(function(t,i){t.addEventListener('click',function(){open(i)})});

/* ---------- open / back / step ---------- */
async function open(i){
  if(st!=='shelf')return;
  st='busy';cur=i;fillPanel(i);
  document.body.classList.add('zoomed');
  var a=A();
  a.label.forEach(function(l){fade(l,0,300)});
  a.glow.forEach(function(g,j){fade(g,j===i?1:0,600)});
  fade(copy,0,300);fade(hint,0,300);
  fade(shade,1,1400,200,'ease');
  groups.forEach(function(g){g.style.transition='none';g.style.opacity=0});
  dimEls(i).forEach(function(el){
    el.style.filter=DIM;
    kf(el,[{filter:CLEAR},{filter:MIDO,offset:.4},{filter:DIM}],1400,'ease-in-out');
  });
  await moveCam(target(i),1400,EO);
  panel.classList.add('on');
  await sleep(100);
  await stagger();
  st='detail';
}
async function back(){
  if(st!=='detail')return;
  st='busy';
  var a=A(),i=cur;
  groupsOut(200);
  await sleep(200);
  panel.classList.remove('on');
  fade(shade,0,900,0,'ease');
  a.glow.forEach(function(g){fade(g,0,900)});
  dimEls(i).forEach(function(el){
    el.style.filter='';
    kf(el,[{filter:DIM},{filter:MIDB,offset:.5},{filter:CLEAR}],1250,'ease-in-out');
  });
  await moveCam(IDENT,1250,EB);
  document.body.classList.remove('zoomed');
  fade(copy,1,300);fade(hint,1,300);
  cur=-1;st='shelf';
}
async function step(d){
  if(st!=='detail')return;
  st='busy';
  var a=A(),old=cur,nw=(cur+d+N)%N;
  groupsOut(200);
  a.glow.forEach(function(g,j){if(j===old)fade(g,0,1400,0,'ease');else if(j===nw)fade(g,1,1400,0,'ease');else fade(g,0,1400,0,'ease')});
  var oldEl=a.nic[old],newEl=a.nic[nw];
  dimEls(-1).filter(function(e){return e!==oldEl&&e!==newEl}).forEach(function(el){
    el.style.filter=DIM;
    kf(el,[{filter:DIM},{filter:PULSE,offset:.4},{filter:DIM}],1400,'ease-in-out');
  });
  newEl.style.filter='';
  kf(newEl,[{filter:DIM},{filter:PULSE,offset:.4},{filter:CLEAR}],1400,'ease-in-out');
  oldEl.style.filter=DIM;
  kf(oldEl,[{filter:CLEAR},{filter:PULSE,offset:.4},{filter:DIM}],1400,'ease-in-out');
  cur=nw;
  var cam=moveCam(target(nw),1400,EO);
  await sleep(200);
  fillPanel(nw);
  await cam;
  await sleep(100);
  await stagger();
  st='detail';
}
$('#back').addEventListener('click',back);
$('#prev').addEventListener('click',function(){step(-1)});
$('#next').addEventListener('click',function(){step(1)});

/* ---------- bag ---------- */
var KEY='zaarab-bag';
var bag=[];
try{
  var raw=JSON.parse(localStorage.getItem(KEY)||'[]');
  if(Array.isArray(raw))bag=raw.filter(function(l){return l&&P[l.p]&&hasSize(l.p,l.s)&&l.q>0}).map(function(l){return {p:l.p|0,s:l.s,q:Math.min(99,l.q|0)}});
}catch(e){bag=[]}
function saveBag(){try{localStorage.setItem(KEY,JSON.stringify(bag))}catch(e){}}
function totalQty(){return bag.reduce(function(s,l){return s+l.q},0)}
function totalPrice(){return bag.reduce(function(s,l){return s+l.q*priceOf(l.p,l.s)},0)}
function renderCount(){$('#count').textContent=totalQty()}
function addItem(p,s){
  var f=bag.filter(function(l){return l.p===p&&l.s===s})[0];
  if(f)f.q=Math.min(99,f.q+1);else bag.push({p:p,s:s,q:1});
  saveBag();renderCount();
}
renderCount();

function bump(){
  var pill=$('#pill'),c=$('#count');
  if(dur(1)){
    pill.animate([{scale:1},{scale:.93},{scale:1.05},{scale:1}],{duration:420,easing:'ease-out'});
    c.animate([{scale:1},{scale:1.45},{scale:.92},{scale:1}],{duration:480,easing:'ease-out'});
  }
}
function fly(i){
  var nic=A().nic[i],nr=nic.getBoundingClientRect(),op=nic.querySelector('.open').getBoundingClientRect();
  var rx=nr.left+.06*nr.width,rw=.88*nr.width,ry=nr.top+.5*nr.height,rh=.48*nr.height;
  var side=Math.min(rw,rh),sx=rx+(rw-side)/2,sy=ry+(rh-side)/2;
  var p=P[i],ar=AR[p.img]||1.4;
  var ph=p.z/100*op.height,pw=ph*ar;
  var offX=op.left+(op.width-pw)*(p.x/100),offY=op.top+(op.height-ph)*(p.y/100);
  var f=document.createElement('div');f.className='fly';
  f.style.cssText='left:'+sx+'px;top:'+sy+'px;width:'+side+'px;height:'+side+'px';
  var inner=document.createElement('i');
  inner.style.backgroundImage='url('+p.img+')';
  inner.style.backgroundSize=pw+'px '+ph+'px';
  inner.style.backgroundPosition=(offX-sx)+'px '+(offY-sy)+'px';
  f.appendChild(inner);document.body.appendChild(f);
  var b=$('#count').getBoundingClientRect(),bx=b.left+b.width/2,by=b.top+b.height/2;
  var x0=sx+side/2,y0=sy+side/2,peak=Math.max(by-18,6+.11*side);
  f.animate([{transform:'translateX(0px)'},{transform:'translateX('+(bx-x0)+'px)'}],{duration:dur(702),easing:'cubic-bezier(.4,0,.3,1)',fill:'forwards'});
  inner.animate([
    {transform:'translateY(0px) scale(1)',borderRadius:'18%',opacity:1,offset:0},
    {transform:'translateY('+((peak-y0)/2)+'px) scale(.5)',borderRadius:'50%',opacity:1,offset:.4},
    {transform:'translateY('+(peak-y0)+'px) scale(.22)',borderRadius:'50%',opacity:1,offset:.72},
    {transform:'translateY('+(by-y0)+'px) scale(.06)',borderRadius:'50%',opacity:.85,offset:1}
  ],{duration:dur(900),easing:'linear',fill:'forwards'});
  setTimeout(function(){f.remove();addItem(i,curSizeFor(i));bump()},dur(900));
}
function curSizeFor(i){return curSize(i)}
$('#add').addEventListener('click',function(){if(st==='detail')fly(cur)});

/* ---------- order view ---------- */
var order=$('#order'),lastFocus=null;
function renderOrder(){
  var box=$('#olines');
  if(!bag.length){
    box.innerHTML='<p class="oempty">السلة فاضية. اختار صنف من الرف وأضفه.</p>';
  }else{
    box.innerHTML=bag.map(function(l,k){
      return '<div class="oline"><div class="oi"><b>'+P[l.p].name+'</b><span>'+SIZE[l.s]+'</span></div>'+
        '<div class="oq"><button type="button" data-a="dec" data-k="'+k+'" aria-label="نقّص">−</button><span>'+l.q+'</span><button type="button" data-a="inc" data-k="'+k+'" aria-label="زوّد">+</button></div>'+
        '<div class="ot">'+(l.q*priceOf(l.p,l.s))+' ج.م</div>'+
        '<button type="button" class="orm" data-a="rm" data-k="'+k+'" aria-label="احذف">×</button></div>';
    }).join('');
  }
  $('#otot').textContent=totalPrice()+' ج.م';
}
$('#olines').addEventListener('click',function(e){
  var b=e.target.closest('button[data-a]');if(!b)return;
  var k=+b.dataset.k,l=bag[k];if(!l)return;
  if(b.dataset.a==='inc')l.q=Math.min(99,l.q+1);
  else if(b.dataset.a==='dec'){l.q--;if(l.q<=0)bag.splice(k,1)}
  else bag.splice(k,1);
  saveBag();renderCount();renderOrder();
});
function openOrder(){
  lastFocus=document.activeElement;
  renderOrder();$('#oerr').textContent='';
  order.classList.add('on');order.setAttribute('aria-hidden','false');
  order.scrollTop=0;
  setTimeout(function(){$('#oclose').focus()},30);
}
function closeOrder(){
  order.classList.remove('on');order.setAttribute('aria-hidden','true');
  if(lastFocus&&lastFocus.focus)try{lastFocus.focus()}catch(e){}
}
function closeToShelf(){closeOrder();if(st==='detail')back()}
$('#count').addEventListener('click',openOrder);
$('#pbag').addEventListener('click',openOrder);
$('#pcoll').addEventListener('click',function(){if(order.classList.contains('on'))closeToShelf();else if(st==='detail')back()});
$('#oclose').addEventListener('click',closeToShelf);
function normDigits(s){return s.replace(/[٠-٩]/g,function(c){return String(c.charCodeAt(0)-1632)}).replace(/[۰-۹]/g,function(c){return String(c.charCodeAt(0)-1776)})}
$('#osend').addEventListener('click',function(){
  var err=$('#oerr'),name=$('#fname').value.trim(),phone=normDigits($('#fphone').value.trim()),addr=$('#faddr').value.trim(),note=$('#fnote').value.trim();
  if(!bag.length){err.textContent='السلة فاضية، ضيف صنف الأول.';return}
  if(!name){err.textContent='اكتب اسمك من فضلك.';$('#fname').focus();return}
  var digits=phone.replace(/\D/g,'');
  if(digits.length<10||digits.length>15){err.textContent='اكتب رقم موبايل صحيح.';$('#fphone').focus();return}
  if(!addr){err.textContent='اكتب العنوان من فضلك.';$('#faddr').focus();return}
  err.textContent='';
  var lines=bag.map(function(l){return l.q+' x '+P[l.p].name+' — '+SIZE[l.s]+' — '+(l.q*priceOf(l.p,l.s))+' ج.م'});
  var msg='طلب جديد من زعرب\n\n'+lines.join('\n')+'\n\nالإجمالي: '+totalPrice()+' ج.م\nالدفع: كاش عند الاستلام\n\nالاسم: '+name+'\nالموبايل: '+phone+'\nالعنوان: '+addr+(note?'\nملاحظات: '+note:'');
  window.open('https://wa.me/201010205071?text='+encodeURIComponent(msg),'_blank','noopener');
});

/* ---------- keys ---------- */
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){
    if(order.classList.contains('on')){closeOrder();return}
    back();return;
  }
  if(order.classList.contains('on'))return;
  var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
  if(e.key==='ArrowLeft'){step(1)}
  else if(e.key==='ArrowRight'){step(-1)}
});

/* ---------- resize ---------- */
function hardReset(){
  document.getAnimations().forEach(function(a){a.cancel()});
  [].forEach.call(document.querySelectorAll('.fly'),function(f){f.remove()});
  Dk.cam.style.transform='';M.cam.style.transform='';camT=IDENT;
  [Dk.base,M.wall].concat(Dk.nic,M.nic,M.refl).forEach(function(e){e.style.filter=''});
  [].concat(Dk.glow,Dk.label,M.glow,M.label).forEach(function(e){e.style.transition='none';e.style.opacity=''});
  [shade,copy,hint].forEach(function(e){e.style.transition='none';e.style.opacity=''});
  panel.classList.remove('on');
  groups.forEach(function(g){g.style.transition='none';g.style.opacity=''});
  document.body.classList.remove('zoomed');
  st='shelf';cur=-1;
}
function onResize(){
  var ph=MQ.matches;
  if(ph!==layout){hardReset();layout=ph;layoutPhone();return}
  layoutPhone();
  if(st==='detail'&&cur>=0){
    var t=target(cur);camT=t;A().cam.style.transform=tf(t);
  }
}
addEventListener('resize',onResize);

layoutPhone();
requestAnimationFrame(function(){document.body.classList.add('ready')});
})();
