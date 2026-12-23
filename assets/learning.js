const Rig = (() => {
"use strict";
const add=(a,b)=>a.map((v,i)=>v+b[i]), sub=(a,b)=>a.map((v,i)=>v-b[i]), mul=(a,s)=>a.map(v=>v*s),
dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0), _q0=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
len=v=>Math.hypot(...v), unit=v=>mul(v,1/(len(v)||1)), mix=(a,b,t)=>a+(b-a)*t, _q1=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),
_q2=x=>(x=_q1(x),x*x*(3-2*x)), ease=(t,a,b)=>_q2((t-a)/(b-a)), rad=d=>d*Math.PI/180,
lerp=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)), yaw=(v,d)=>{let a=rad(d),[x,y,z]=v;return [x*Math.cos(a)+z*Math.sin(a),y,-x*Math.sin(a)+z*Math.cos(a)]};
const _q3=(v,d)=>{let a=rad(d),[x,y,z]=v;return [x,y*Math.cos(a)-z*Math.sin(a),y*Math.sin(a)+z*Math.cos(a)]};
const _q4={R:'#2176d5',L:'#d84b45',C:'#657782'};
const _q5 = {
PELVIS:{parent:null,side:'C',ja:'骨盤'}, CHEST:{parent:'PELVIS',side:'C',ja:'胸'},
NECK:{parent:'CHEST',side:'C',ja:'首'}, HEAD:{parent:'NECK',side:'C',ja:'頭'},
};
for(const s of ['R','L']) for(const [name,parent,ja] of [
['SHOULDER','CHEST','肩'],['ELBOW',s+'_SHOULDER','肘'],['WRIST',s+'_ELBOW','手首'],['HAND',s+'_WRIST','手'],
['HIP','PELVIS','股関節'],['KNEE',s+'_HIP','膝'],['ANKLE',s+'_KNEE','足首'],['TOE',s+'_ANKLE','つま先'],['HEEL',s+'_ANKLE','かかと']
]) _q5[s+'_'+name]={parent,side:s,ja:(s==='R'?'右':'左')+ja};
const base={spine:.294,neck:.125,head:.115,shoulderX:.17,shoulderY:.056,hipX:.115,upperArm:.255,forearm:.235,hand:.078,thigh:.325,shin:.34,ankleY:.079,toe:.164,heel:.069,blade:.82,handle:.116,guardOffset:.044};
const _q6={cat:{ja:'猫用',scale:1},mouse:{ja:'ネズミ用',scale:.75}};
const _q7=profile=>Object.fromEntries(Object.entries(base).map(([k,v])=>[k,v*_q6[profile].scale]));
const _q8=[
{id:'guard',ja:'アンガルド',sub:'構え',duration:2.1},
{id:'advance',ja:'マルシェ',sub:'前進',duration:1.7},
{id:'retreat',ja:'ロンペ',sub:'後退',duration:1.7},
{id:'lunge',ja:'ファント',sub:'踏み込み',duration:1.65},
{id:'evade',ja:'回避',sub:'上体をかわす',duration:1.75},
{id:'recover',ja:'復帰',sub:'構えに戻る',duration:1.65},
{id:'sequence',ja:'連続動作',sub:'全動作を確認',duration:10.55}
];
const _q9=Object.entries(_q5).filter(([,j])=>j.parent!==null).map(([id,j])=>({child:id,parent:j.parent,side:j.side}));
const _qa={front:0,right:90,back:180,left:270};
const _qb=Object.freeze({sword:{parent:'R_HAND',gripJoint:'R_WRIST',guardOffset:base.guardOffset,blade:base.blade,handle:base.handle},leftHand:null});
function ik(a,b,l1,l2,pole) {
const d=sub(b,a),dist=len(d),axis=unit(d);
if(dist>l1+l2+1e-8||dist<Math.abs(l1-l2)-1e-8)throw Error('Unreachable joint target '+dist+' vs '+(l1+l2));
const _qc=(l1*l1-l2*l2+dist*dist)/(2*dist), h=Math.sqrt(Math.max(0,l1*l1-_qc*_qc));
let n=sub(pole,mul(axis,dot(pole,axis)));
if(len(n)<1e-5)n=_q0(axis,[1,0,0]);
return add(add(a,mul(axis,_qc)),mul(unit(n),h));
}
function motion(id,t){
t=_q1(t); const e=(a,b)=>ease(t,a,b), lift=(a,b)=>Math.sin(Math.PI*e(a,b)), a={travelR:0,travelL:0,liftR:0,liftL:0,pelvisZ:0,pelvisY:.585,lean:0,extend:0,free:0,evade:0,label:'右足を前、左足を後ろにして構える。',active:'guard',progress:t};
if(id==='guard')return a;
if(id==='advance'){
a.travelR=.24*e(.10,.47);a.travelL=.24*e(.47,.86);a.liftR=.048*lift(.10,.47);a.liftL=.043*lift(.47,.86);a.pelvisZ=.24*e(.13,.85);
a.pelvisY-=.014*Math.sin(Math.PI*e(.10,.87));a.label=t<.47?'右足を先に前へ。':'左足を寄せ、元の間隔に戻す。';
}else if(id==='retreat'){
a.travelL=-.24*e(.10,.47);a.travelR=-.24*e(.47,.86);a.liftL=.044*lift(.10,.47);a.liftR=.045*lift(.47,.86);a.pelvisZ=-.24*e(.13,.85);
a.pelvisY-=.014*Math.sin(Math.PI*e(.10,.87));a.label=t<.47?'左足を先に後ろへ。':'右足を引いて、構えの間隔に戻す。';
}else if(id==='lunge'||id==='recover'){
const _qd=id==='recover', q=_qd?1-e(.10,.82):e(.20,.76), ex=_qd?1-e(.22,.94):e(.07,.45);
a.travelR=.47*q;a.liftR=.094*Math.sin(Math.PI*q);a.pelvisZ=.365*q;a.pelvisY-=.101*q;a.lean=-9*q;a.extend=ex;a.free=_qd?1-e(.15,.86):e(.24,.72);
a.label=_qd?(t<.18?'左足を支えに、腰を後ろへ戻し始める。':'右足を引き、両腕を構えに戻す。'):(t<.25?'右腕を伸ばしてから踏み出す。':t<.77?'左足で床を押し、右足を踏み出す。左腕は後方へ。':'右足で着地。左脚は伸び、左腕は後ろへ。');
}else if(id==='evade'){
const q=e(.12,.47)-e(.55,.90);a.pelvisZ=-.09*q;a.pelvisY-=.075*q;a.lean=18*q;a.evade=q;a.extend=.11*q;a.free=-.26*q;a.label=t<.55?'足を保ち、膝を曲げて上体を後方へかわす。右手の剣を保持。':'重心を戻し、構えに復帰。';
}else if(id==='sequence'){
const _qe=[['guard',.8,0],['advance',1.7,0],['retreat',1.7,.24],['lunge',1.65,0],['recover',1.65,0],['evade',1.75,0],['guard',1.3,0]];let at=t*10.55;
for(let i=0;i<_qe.length;i++){
const [m,d,z]=_qe[i];
if(at<=d||i===_qe.length-1){const v=motion(m,_q1(at/d));v.travelR+=z;v.travelL+=z;v.pelvisZ+=z;return v;}at-=d;
}
}
a.active=id;return a;
}
function sample(profile='cat',id='guard',t=0){
if(!_q6[profile])throw Error('unknown profile');
const D=_q7(profile),s=_q6[profile].scale,A=motion(id,t),j={},p=(x,y,z)=>mul([x,y,z],s);
const _qf=p(0,A.pelvisY,-A.pelvisZ-.012),_qg=53-5*A.extend,_qh=58-9*A.extend;
const _qi=v=>_q3(yaw(v,_qh),A.lean), _qj=v=>yaw(v,_qg);
j.PELVIS=_qf;j.CHEST=add(_qf,_qi([0,D.spine,0]));
j.NECK=add(j.CHEST,_qi([0,D.neck,0]));
j.HEAD=add(j.NECK,_q3([0,D.head,0],A.lean*.26));
for(const side of ['R','L']){
const R=side==='R',k=R?1:-1,S=side+'_';
j[S+'HIP']=add(_qf,_qj([k*D.hipX,0,0]));
j[S+'SHOULDER']=add(j.CHEST,_qi([k*D.shoulderX,D.shoulderY,0]));
const tr=R?A.travelR:A.travelL,up=R?A.liftR:A.liftL;
const _qk=R?[0,0,-1]:unit([-.976,0,.218]);
const _ql=p(R?.076:-.083,base.ankleY+up,(R?-.285:.227)-tr);
j[S+'ANKLE']=_ql;j[S+'KNEE']=ik(j[S+'HIP'],_ql,D.thigh,D.shin,_qk);
j[S+'TOE']=add(_ql,add(mul(_qk,D.toe),[0,-D.ankleY*.74,0]));
j[S+'HEEL']=add(_ql,add(mul(_qk,-D.heel),[0,-D.ankleY*.74,0]));
const sh=j[S+'SHOULDER'],e=A.extend,f=A.free;
const off=R?p(.034,-.176+.143*e,-.302-.1848*e):p(-.084-.026*f,-.025-.108*f,.255+.201*f);
j[S+'WRIST']=add(sh,off);
j[S+'ELBOW']=ik(sh,j[S+'WRIST'],D.upperArm,D.forearm,R?[.05,-1,.20]:[-.20,-1,.09]);
const axis=R?unit([.028,mix(.218,.012,e)-.05*A.evade,-1]):unit([-.30,mix(.46,-.14,f),.94]);
j[S+'HAND']=add(j[S+'WRIST'],mul(axis,D.hand));
}
const hand=j.R_HAND,axis=unit(sub(hand,j.R_WRIST)),_qm=add(hand,mul(axis,D.guardOffset)),
tip=add(_qm,mul(axis,D.blade)),_qn=add(_qm,mul(axis,-D.handle));
return {profile,id,t,j,dimensions:D,pose:A,sword:{parent:'R_HAND',origin:hand,axis,guard: _qm,tip,pommel: _qn,length:D.blade},forward:[0,0,-1],chestForward:_qi([0,0,-1]),headForward:_q3([0,0,-1],A.lean*.26)};
}
function camera(az=90,el=8){
const a=rad(az),e=rad(el),_qo=[-Math.cos(a),0,-Math.sin(a)],
_qp=[Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e)],up=_q0(_qp,_qo);
return {az,el,right: _qo,up,toward: _qp,project:p=>[dot(p,_qo),-dot(p,up),dot(p,_qp)]};
}
const rest=sample('cat'), _qq=Object.fromEntries(_q9.map(e=>[e.child,len(sub(rest.j[e.child],rest.j[e.parent]))]));
function verify(p,tol=1e-8){
let _qr=0;const _qs=[],s=_q6[p.profile].scale;
for(const e of _q9){const l=len(sub(p.j[e.child],p.j[e.parent])),_qt=Math.abs(l-_qq[e.child]*s);_qr=Math.max(_qr,_qt);if(_qt>tol||!Number.isFinite(_qt))_qs.push(e.child+' length '+l);}
const q=p.sword;const _qu=Math.abs(len(sub(q.tip,q.guard))-base.blade*s);
if(q.parent!=='R_HAND'||len(sub(q.origin,p.j.R_HAND))>tol||len(sub(q.guard,add(p.j.R_HAND,mul(q.axis,p.dimensions.guardOffset))))>tol)_qs.push('Sword attachment');
if(_qu>tol||Math.abs(len(sub(q.guard,q.pommel))-base.handle*s)>tol)_qs.push('Sword length');if(dot(unit(sub(q.tip,q.guard)),unit(sub(p.j.R_HAND,p.j.R_WRIST)))<1-tol)_qs.push('Sword direction');
return {ok:_qs.length===0,errors: _qs,maxError:Math.max(_qr,_qu)};
}
function data(){
return {version:'1.0',unit:'normalized meter, illustrative proportions',coordinateSystem:{handedness:'right',x:'anatomical right in the neutral orientation',y:'up',negativeZ:'forward / opponent',groundY:0},
rightHanded:true,colors:_q4,joints:_q5,boneLengths:_qq,profiles:_q6,dimensions:base,attachments:_qb,
sampleRateTarget:30,motions:_q8.map(m=>({...m})),notes:'Shared topology, both profiles use the same motion equations. Foot contacts and IK are computed, not mirrored.'};
}
function exportData(){
const d=data(), _qv=v=>v.map(x=>+x.toFixed(7)); for(const m of d.motions){let n=Math.ceil(m.duration*30);m.frames=Array.from({length:n+1},(_,i)=>{let t=i/n,o=sample('cat',m.id,t);return {t:+(t*m.duration).toFixed(6),joints:Object.fromEntries(Object.entries(o.j).map(([k,v])=>[k,_qv(v)])),sword:{parent:o.sword.parent,guard:_qv(o.sword.guard),tip:_qv(o.sword.tip),pommel:_qv(o.sword.pommel)}}});}return d;
}
return {sample,camera,verify,exportData,motion,base,lengths: _q7,PROFILES: _q6,JOINTS: _q5,edges: _q9,specs: _qq,COLORS: _q4,MOTIONS: _q8,ANGLES: _qa,attach: _qb,add,sub,mul,dot,cross: _q0,len,unit,lerp,clamp: _q1,rad};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Rig;
;
const ShortRig=(()=>{
const _qw=typeof module!=='undefined'&&module.exports?require('./rig.js'):Rig;
const {add,sub,mul,len,unit,dot,edges,PROFILES}=_qw,LEG=.83;
const base={..._qw.base,thigh:_qw.base.thigh*LEG,shin:_qw.base.shin*LEG,hipX:_qw.base.hipX*LEG};
const _qx=profile=>Object.fromEntries(Object.entries(base).map(([k,v])=>[k,v*PROFILES[profile].scale]));
function sample(profile='cat',id='guard',t=0){
const old=_qw.sample(profile,id,t),j={},s=PROFILES[profile].scale,h=old.dimensions.ankleY;
const _qy=v=>[v[0]*LEG,h+(v[1]-h)*LEG,v[2]*LEG];
const _qz=_qy(old.j.PELVIS),_q10=sub(_qz,old.j.PELVIS);
for(const [key,v] of Object.entries(old.j)){
if(key==='PELVIS'||/^[RL]_(HIP|KNEE|ANKLE)$/.test(key))j[key]=_qy(v);
else if(/^[RL]_(TOE|HEEL)$/.test(key)){const a=key[0]+'_ANKLE';j[key]=add(_qy(old.j[a]),sub(v,old.j[a]));}
else j[key]=add(v,_q10);
}
const pose={...old.pose};for(const k of ['travelR','travelL','liftR','liftL','pelvisZ'])pose[k]*=LEG;
pose.pelvisY=old.dimensions.ankleY/s+(pose.pelvisY-old.dimensions.ankleY/s)*LEG;
const _q11={...old.sword};for(const k of ['origin','guard','tip','pommel'])_q11[k]=add(_q11[k],_q10);
return {...old,j,sword: _q11,pose,dimensions:_qx(profile),physique:'short-v3',legRatio:LEG};
}
const rest=sample('cat'),_q12=Object.fromEntries(edges.map(e=>[e.child,len(sub(rest.j[e.child],rest.j[e.parent]))]));
function verify(p,tol=1e-8){
const _q13=PROFILES[p.profile].scale,_q14=[];let _q15=0;
for(const e of edges){const a=len(sub(p.j[e.child],p.j[e.parent])),err=Math.abs(a-_q12[e.child]*_q13);_q15=Math.max(_q15,err);if(!Number.isFinite(err)||err>tol)_q14.push(e.child);}
const q=p.sword,_q16=Math.abs(len(sub(q.tip,q.guard))-base.blade*_q13);_q15=Math.max(_q15,_q16);
if(q.parent!=='R_HAND'||len(sub(q.origin,p.j.R_HAND))>tol||len(sub(q.guard,add(p.j.R_HAND,mul(q.axis,p.dimensions.guardOffset))))>tol)_q14.push('Sword anchor');
if(_q16>tol||Math.abs(len(sub(q.guard,q.pommel))-base.handle*_q13)>tol||dot(unit(sub(q.tip,q.guard)),unit(sub(p.j.R_HAND,p.j.R_WRIST)))<1-tol)_q14.push('Sword length/direction');
return {ok:!_q14.length,errors: _q14,maxError: _q15};
}
function exportData(){
const d=_qw.exportData(),_q17=v=>v.map(x=>+x.toFixed(7));d.version='3.0-short';d.baseRigVersion='1.0';d.legRatio=LEG;d.boneLengths=_q12;d.dimensions=base;d.notes='Recomputed scaled lower-body solution, 83% leg length, ankle height and foot lengths unchanged. Upper body and weapon translated together. Original rig v1.0 is preserved.';
for(const m of d.motions){const n=Math.ceil(m.duration*30);m.frames=Array.from({length:n+1},(_,i)=>{const p=sample('cat',m.id,i/n);return {t:+(i/n*m.duration).toFixed(6),joints:Object.fromEntries(Object.entries(p.j).map(([k,v])=>[k,_q17(v)])),sword:{parent:p.sword.parent,guard:_q17(p.sword.guard),tip:_q17(p.sword.tip),pommel:_q17(p.sword.pommel)}}});}
return d;
}
return {..._qw,base,specs: _q12,lengths: _qx,sample,verify,exportData,LEG};
})();
if(typeof module!=='undefined')module.exports=ShortRig;
;
const COURSE_GROUPS=[{"id":"basic","title":"基本動作","intro":"1匹ずつ、足の運び方と姿勢を学ぶ。","items":[{"id":"guard","track":"fente","name":"構え","fr":"En garde","profile":"cat","start":0,"end":0,"hint":"右足を前、左足を後ろにして膝を軽く曲げ、剣先を相手へ向けます。","jaName":"アンガルド","jaSubtitle":"構え"},{"id":"advance","track":"advance","name":"前進","fr":"Marche","profile":"cat","start":0,"end":1,"hint":"右足から前進し、左足を寄せて元の足幅に戻します。","jaName":"マルシェ","jaSubtitle":"前進"},{"id":"retreat","track":"retreat","name":"後退","fr":"Rompre","profile":"cat","start":0,"end":1,"hint":"左足から後退し、右足を引いて元の足幅に戻します。","jaName":"ロンペ","jaSubtitle":"後退"},{"id":"lunge","track":"fente","name":"踏み込み","fr":"Fente","profile":"cat","start":0,"end":0.5,"hint":"剣を持つ腕を伸ばし、右足を踏み出します。","jaName":"ファント","jaSubtitle":"踏み込み"},{"id":"evade","track":"evade","name":"回避","fr":"Esquive","profile":"cat","start":0,"end":1,"hint":"剣先と相手を見ながら、上体と重心を移動します。","jaName":"エスキブ","jaSubtitle":"攻撃をかわす動作"},{"id":"recover","track":"fente","name":"構えへの復帰","fr":"Retour en garde","profile":"cat","start":0.5,"end":1,"hint":"前足で床を押し、元の足幅の構えへ戻します。","jaName":"ファントからの復帰","jaSubtitle":"構えに戻る"},{"id":"pair","track":"pair","name":"前進と後退","fr":"Marche · Rompre","profile":"cat","start":0,"end":1,"hint":"前進と後退を続けて、足幅を保つ練習をします。","jaName":"マルシェとロンペ","jaSubtitle":"前進と後退"}]},{"id":"exchange","title":"基本的な攻防","intro":"二匹の間合いと攻防を見る。","items":[{"id":"duel","track":"duel","name":"間合いを保つ","fr":"Marche · Rompre","profile":"both","start":0,"end":1,"hint":"","jaName":"マルシェとロンペによる間合いの調整","jaSubtitle":"相手との距離を調整する"},{"id":"exchange","track":"exchange","name":"踏み込みと回避","fr":"Fente · Rompre","profile":"both","start":0,"end":1,"hint":"","jaName":"ファントとロンペ","jaSubtitle":"踏み込みと後退"},{"id":"riposte","track":"riposte","name":"パラード・リポスト","fr":"Parade · Riposte","profile":"both","start":0,"end":1,"hint":"","jaName":"パラードからリポスト","jaSubtitle":"攻撃を受けて突き返す"},{"id":"counter","track":"counter","name":"カウンターアタック","fr":"Contre-attaque","profile":"both","start":0,"end":1,"hint":"","jaName":"コントルアタック","jaSubtitle":"相手の攻撃に対する反撃"},{"id":"forearm","track":"forearm","name":"前腕への突き","fr":"Touche à l’avant-bras","profile":"both","start":0,"end":1,"hint":""},{"id":"thigh","track":"thigh","name":"太ももへの突き","fr":"Touche à la cuisse","profile":"both","start":0,"end":1,"hint":""}]},{"id":"blades","title":"剣の操作と攻防","intro":"剣先・剣の接触と攻撃を観察する。","items":[{"id":"feint","track":"feint","name":"フェイントからの攻撃","fr":"Feinte et dégagement","profile":"both","start":0,"end":1,"hint":"","jaName":"フェイントからのデガジェ","jaSubtitle":"フェイントで誘い、剣先をかわす"},{"id":"beat","track":"beat","name":"バットマン・アタック","fr":"Attaque par battement","profile":"both","start":0,"end":1,"hint":"","jaSubtitle":"相手の剣を打って攻撃する"},{"id":"indirect","track":"indirect","name":"間接リポスト","fr":"Riposte par dégagement","profile":"both","start":0,"end":1,"hint":"","jaName":"デガジェによるリポスト","jaSubtitle":"剣先をかわして突き返す"},{"id":"derobement","track":"derobement","name":"デロブマン","fr":"Dérobement","profile":"both","start":0,"end":1,"hint":"","jaSubtitle":"相手の剣の操作をかわす"}]},{"id":"renewal","title":"攻撃の継続と反撃","intro":"最初の攻撃に続く動きを学ぶ。","items":[{"id":"remise","track":"remise","name":"レミーズ","fr":"Remise","profile":"both","start":0,"end":1,"hint":"","jaSubtitle":"攻撃をそのまま継続する"},{"id":"contest","track":"contest","name":"レミーズとリポスト","fr":"Remise et riposte","profile":"both","start":0,"end":1,"hint":""},{"id":"reply","track":"reply","name":"コントル・リポスト","fr":"Contre-riposte","profile":"both","start":0,"end":1,"hint":"","jaName":"コントルリポスト","jaSubtitle":"リポストに対する反撃"},{"id":"miss","track":"miss","name":"リポストの空振りとレミーズ","fr":"Riposte manquée et remise","profile":"both","start":0,"end":1,"hint":""},{"id":"reprise","track":"reprise","name":"ルプリーズ（再攻撃）","fr":"Reprise de l’attaque","profile":"both","start":0,"end":1,"hint":"","jaName":"ルプリーズ","jaSubtitle":"構え直して再攻撃する"},{"id":"redouble","track":"redouble","name":"ルドゥブルマン","fr":"Redoublement","profile":"both","start":0,"end":1,"hint":"","jaSubtitle":"新たな攻撃を続ける"},{"id":"contretemps","track":"contretemps","name":"コントル・タン","fr":"Contre-temps","profile":"both","start":0,"end":1,"hint":"","jaName":"コントルタン","jaSubtitle":"相手の反撃に対処する"},{"id":"tempo","track":"tempo","name":"フェイント・イン・タイム","fr":"Finta in tempo","profile":"both","start":0,"end":1,"hint":"","jaSubtitle":"反撃を誘ってかわす"}]},{"id":"referee","title":"審判の判定を理解する攻防","intro":"攻撃の順序と判定を比べる。","items":[{"id":"simultaneous","track":"simultaneous","name":"同時攻撃","fr":"Attaques simultanées","profile":"both","start":0,"end":1,"hint":""},{"id":"preparation","track":"preparation","name":"準備動作への攻撃","fr":"Attaque sur la préparation","profile":"both","start":0,"end":1,"hint":"","jaName":"アタック・オン・プレパレーション","jaSubtitle":"準備動作への攻撃"},{"id":"line","track":"line","name":"ポワント・アン・リニュ","fr":"Pointe en ligne","profile":"both","start":0,"end":1,"hint":"","jaSubtitle":"剣を持つ腕を伸ばしたまま、剣先で相手の有効面を継続して威嚇する構え（FIE t.15）"},{"id":"linebeat","track":"linebeat","name":"リニュに対するバットマン","fr":"Battement sur la pointe en ligne","profile":"both","start":0,"end":1,"hint":"","jaName":"ポワント・アン・リニュに対するバットマン","jaSubtitle":"伸ばされた相手の剣を打つ"},{"id":"pause","track":"pause","name":"攻撃の中断と相手の攻撃","fr":"Interruption de l’attaque","profile":"both","start":0,"end":1,"hint":""}]},{"id":"special","title":"特殊な攻防","intro":"走り込みと通過を学ぶ。","items":[{"id":"fleche","track":"fleche","name":"フレッシュとすれ違い","fr":"Flèche et dépassement","profile":"both","start":0,"end":1,"hint":""}]}];
const Course=(()=>{
const tr=x=>typeof I18n==='undefined'?x:I18n.t(x),_q18=()=>typeof I18n!=='undefined'&&I18n.active;
const _q19=x=>_q18()?tr(x.name):(x.jaName||x.name);
const _q1a=COURSE_GROUPS,all=_q1a.flatMap(g=>g.items.map(x=>({...x,group:g.id,section:g.title})));
const _q1b={direct:'exchange','disengage-solo':'feint','feint-solo':'feint','beat-solo':'beat','parry-solo':'riposte','riposte-solo':'riposte','fleche-solo':'fleche'};
const _q1c=()=>{const id=new URLSearchParams(location.search).get('lesson');return all.find(x=>x.id===(_q1b[id]||id))||all[0]};
function clock(motion,entry){
const raw=motion.tracks[entry.track],solo=entry.profile!=='both';
const _q1d=solo?{...raw,name:entry.name,fr:entry.fr,duration:Math.max(.1,raw.duration*(entry.end-entry.start)),labels:['開始','動作','終了'],landmarks:[0,.5,1]}:raw;
const _q1e={..._q1d,name:_q19(entry),labels:_q1d.labels.map(tr)};
const _q1f=(id,p)=>{
const f=motion.locate(entry.track,entry.start+(entry.end-entry.start)*p);
const _q1g=solo?{...f,index:p===1?2:p>.01?1:0,short:_q1e.labels[p===1?2:p>.01?1:0],hint:entry.hint}:f;
return _q18()?{..._q1g,short:tr(_q1g.short),hint:(solo?'':_q1e.labels[_q1g.index]+' · ')+I18n.observation(entry.id,_q1g.hint)}:_q1g;
};
return {tracks:{[entry.id]:_q1e},locate: _q1f};
}
function navigation(entry){
const $=id=>document.getElementById(id),_q1h=()=>location.hash==='#epee'?'epee':'foil',url=x=>'learn.html?lesson='+encodeURIComponent(x.id)+'#'+_q1h();
const at=all.findIndex(x=>x.id===entry.id),_q1i=entry.group==='basic',_q1j=_q1i?all.filter(x=>x.group==='basic'):all.filter(x=>x.group!=='basic');
$('water-title').textContent=_q19(entry);const _q1k=_q18()?(window.FENCING_LOCALE?.subtitles?.[entry.id]||''):(entry.jaSubtitle||'');$('water-ja-subtitle').textContent=_q1k;$('water-ja-subtitle').hidden=!_q1k;$('water-french').textContent=entry.fr;$('water-french').hidden=_q18()&&I18n.lang==='fr';
$('lesson-progress').textContent=tr(_q1i?'基本動作':'攻防・判定')+' '+(_q1j.findIndex(x=>x.id===entry.id)+1)+' / '+_q1j.length;
function refresh(){
const w=_q1h(),name=w==='epee'?'エペ':'フルーレ',list=w+'.html#'+entry.group;
$('course-return').href=list;$('course-return').textContent=tr(name+'の教材一覧に戻る');
$('course-return-bottom').href=list;
for(const suffix of ['', '-top']){
const prev=$('lesson-prev'+suffix),next=$('lesson-next'+suffix);
prev.href=at>0?url(all[at-1]):w+'.html';prev.textContent=at>0?tr('前へ：')+_q19(all[at-1]):tr('教材一覧に戻る');
next.href=at+1<all.length?url(all[at+1]):'rules.html#'+w;
next.textContent=at+1<all.length?tr('次へ：')+_q19(all[at+1]):tr('次へ：有効面・用具');
}
}
refresh();window.addEventListener('hashchange',refresh);
}
return {groups: _q1a,all,selected: _q1c,clock,navigation,displayName: _q19};
})();
;
const SIGNALS={
"beforePass": [{"at":0.2791666666666667,"cat":"red","mouse":"off"}],
"afterPause": [{"at":0.6583333333333333,"cat":"red","mouse":"green"}],
"indirectHit": [{"at":0.6777777777777778,"cat":"off","mouse":"green"}],
"feintInTime": [{"at":0.6375,"cat":"off","mouse":"green"}],
"lowAttack": [{"at":0.6208333333333333,"cat":"red","mouse":"off"}],
"secondLunge": [{"at":0.65,"cat":"red","mouse":"off"}],
"missRemise": [{"at":0.6416666666666667,"cat":"red","mouse":"off"}],
"counterReply": [{"at":0.6625,"cat":"red","mouse":"off"}],
"lineHeld": [{"at":0.5833333333333334,"cat":"red","mouse":"green"}],
"onPreparation": [{"at":0.5444444444444444,"cat":"red","mouse":"green"}],
"sameStart": [{"at":0.44166666666666665,"cat":"red","mouse":"green"}],
"bothAfterParry": [{"at":0.5384615384615384,"cat":"red","mouse":"green"}],
"secondTouch": [{"at":0.5069,"cat":"red","mouse":"off"}],
"catOnly": [{"at":0.5448717948717948,"cat":"red","mouse":"off"}],
"legFoil": [{"at":0.39,"cat":"white","mouse":"off"}],
"legEpee": [{"at":0.39,"cat":"red","mouse":"off"}],
"armFoil": [{"at":0.38,"cat":"white","mouse":"off"}],
"armEpee": [{"at":0.38,"cat":"red","mouse":"off"}],
"bothTorso": [{"at":0.3974358974358974,"cat":"red","mouse":"green"}],
"mouseOnly": [{"at":0.57,"cat":"off","mouse":"green"}],
"noHit": [{"at":0.38,"cat":"off","mouse":"off"}]
}
,RULINGS={
"fleche": {
"shared":{"signals":"beforePass","prompt":"猫の剣先が胴に届いたのは、すれ違う前でしょうか、後でしょうか？","title":"猫に1点","text":"猫はすれ違う前にネズミの胴を突きました。この例では両種目とも猫に1点です。相手を完全に通り過ぎたら、審判はアルトをかけます。","article":"t.28"}
},
"pause": {
"shared":{"signals":"afterPause","prompt":"猫が腕を引いて止まったあと、先に突き始めたのはどちらでしょう？　「中断」と「反撃」を見比べましょう。"},
"foil":{"title":"ネズミに1点","text":"猫は上を突くと見せたあと、腕を引いて攻撃を中断しました。その間にネズミが突き始め、猫は遅れて攻撃を再開しました。この両灯ではネズミの突きが優先されます。","article":"t.89.5(d)"},
"epee":{"title":"両者に1点ずつ","text":"エペでは攻撃の優先権を使いません。今回は両方の剣先が胴に届き、審判器が両方の突きを有効と記録しました。ダブルヒットで0対0から1対1になります。","article":"t.92"}
},
"indirect": {
"shared":{"signals":"indirectHit","prompt":"㉖ではネズミが先に突くと見せて、猫の受けを誘いました。今回は「受け」で止めて、どちらが先に相手の剣を受けたか見てみましょう。","title":"ネズミに1点","text":"ネズミは猫の攻撃を高い位置で受け、剣先を相手の剣の下に通して反対側から突き返しました。これがデガジェによる間接リポストです。ネズミの突きだけが胴に届きました。","article":"t.11.2"}
},
"tempo": {
"shared":{"signals":"feintInTime","prompt":"猫が受けようとしたとき、ネズミの剣先はどこを通ったでしょう？　㉕と見比べてみましょう。","title":"ネズミに1点","text":"ネズミが突くと見せると、猫はその剣を受けようとします。ネズミは剣先を下げて受けをかわし、踏み込んで猫の胴を突きました。ネズミの突きだけが届いたので、両種目ともネズミに1点です。","article":""}
},
"contretemps": {
"shared":{"signals":"counterReply","prompt":"ネズミは猫の剣を受けてから突いたでしょうか？　「反撃」と「受け」を見比べましょう。","title":"猫に1点","text":"猫が前進すると、ネズミは剣を受けずに突いてきました。このカウンターアタックに猫が対応するのがコントル・タンです。今回は猫が剣を受けて突き返し、その突きだけが胴に届きました。","article":"t.13.4"}
},
"redouble": {
"shared":{"signals":"lowAttack","prompt":"猫の最初の突きを受けたネズミは、突き返したでしょうか？　次に猫の右足と右肘を見ましょう。","title":"猫に1点","text":"ネズミは受けたあとに突き返しませんでした。猫は右足を前に残し、肘を曲げてから胴の低い位置へ新たに攻撃しました。これがルドゥブルマンの一例です。二度目の突きだけが胴に届き、両種目とも猫に1点です。","article":"t.13.2"}
},
"reprise": {
"shared":{"signals":"secondLunge","prompt":"最初の攻撃を受けられたあと、猫の右足と右肘はどう動いたでしょうか？","title":"猫に1点","text":"猫は右足を引いて構えに戻り、すぐに新しい攻撃を始めました。これがルプリーズです。レミーズの教材では、腕を引かずに突き直していました。今回は二度目の攻撃だけが胴に届き、両種目とも猫に1点です。","article":"t.13.3"}
},
"miss": {
"shared":{"signals":"missRemise","prompt":"ネズミの剣先と猫の胴の間に注目しましょう。猫はもう一度突く前に、右腕を引いたでしょうか？","title":"猫に1点","text":"ネズミの突き返しは猫の胴に届きません。猫は受け直さず、右腕を伸ばしたまま剣先を戻して突き直します。これがレミーズです。今回は猫の突きだけが当たり、両種目とも猫に1点です。","article":"t.13.1"}
},
"reply": {
"shared":{"signals":"counterReply","prompt":"最初に受けたのはどちらでしょう。次に、突き返しを受けたのはどちらでしょう。","title":"猫に1点","text":"ネズミが猫の攻撃を受けて突き返し、今度は猫がそのリポストを受けて突き返しました。これがコントル・リポストです。胴に届いたのは猫の最後の突きだけなので、両種目とも猫に1点です。","article":"t.9.1"}
},
"derobement": {
"shared":{"signals":"lineHeld","prompt":"「かわす」で止めて、二本の剣の間を見てみましょう。猫はネズミの剣を叩けたでしょうか？"},
"foil":{"title":"ネズミに1点","text":"ネズミが剣先をかわしたため、猫のバットマンは空振りしました。ここで攻撃の優先権はネズミに移ります。猫もそのまま突いて両灯になりましたが、得点はネズミです。","article":"t.84.2、t.89.5(b)"},
"epee":{"title":"両者に1点ずつ","text":"猫のバットマンは空振りしました。エペでは攻撃の優先権を使いません。この例では両者の突きが有効と記録されたため、ダブルヒットで0対0から1対1になります。","article":"t.92"}
},
"linebeat": {
"shared":{"signals":"lineHeld","prompt":"ネズミのリニュが成立したあと、猫はどうしますか？　「叩く」と「外す」でネズミの剣先の位置を比べましょう。"},
"foil":{"title":"猫に1点","text":"猫はネズミの剣を叩いて剣先を胴から外し、すぐにまっすぐ突きました。ネズミはその攻撃を受けずに剣先を戻したので、両灯でも猫の攻撃が優先されます。相手のリニュは剣先を実際にそらす必要があり、単なる接触では不十分です。バットマンは相手の剣の弱部（剣先側3分の2）に行うのが正しい動作です。","article":"t.84.1、t.85.1、t.89.4(e)"},
"epee":{"title":"両者に1点ずつ","text":"猫が剣を叩いたあと、ネズミも剣先を戻して胴を突きました。エペでは攻撃の優先権を使いません。双方の突きが有効と記録されたので、ダブルヒットで0対0から1対1になります。","article":"t.92"}
},
"line": {
"shared":{"signals":"lineHeld","prompt":"猫が攻撃を始めたとき、ネズミの右腕はもう伸びていましたか？　剣先がどこを向いているかも見てみましょう。"},
"foil":{"title":"ネズミに1点","text":"猫が攻撃を始める前から、ネズミは右腕をまっすぐ伸ばし、剣先で猫の胴を狙い続けていました。猫はその剣を払いのけずに突いたので、ネズミのリニュが優先されます。","article":"t.15、t.84.1、t.89.5(a)"},
"epee":{"title":"両者に1点ずつ","text":"エペでは、先に腕を伸ばしていても優先権はありません。この例ではどちらの突きも有効と記録されたので、ダブルヒットで0対0から1対1になります。","article":"t.92"}
},
"preparation": {
"shared":{"signals":"onPreparation","prompt":"先に前進したのは猫です。では、先に剣先で相手の胴を脅かしたのはどちらでしょう？"},
"foil":{"title":"ネズミに1点","text":"猫は右肘を曲げ、剣先を上げて前進しました。猫がまだ準備をしている間に、ネズミが先に腕を伸ばして胴を狙い、そのまま突きました。両灯でもネズミの攻撃が優先されます。","article":"t.83.2(d)"},
"epee":{"title":"両者に1点ずつ","text":"エペでは攻撃を始めた順番で得点を決めません。この例では双方の突きが有効と記録され、ダブルヒットで0対0から1対1になります。","article":"t.92"}
},
"simultaneous": {
"shared":{"signals":"sameStart","prompt":"右手が動き出す瞬間に注目しましょう。どちらかが相手の攻撃を見てから動きましたか？"},
"foil":{"title":"同時攻撃・得点なし","text":"二匹は同時に攻撃を始め、そのまま互いの胴を突きました。どちらにも優先権がなく、得点は0対0のままです。両灯だけでは同時攻撃と判断できません。","article":"t.89.1–2"},
"epee":{"title":"両者に1点ずつ","text":"エペでは攻撃の優先権を使いません。二匹の突きがともに有効と記録されたので、ダブルヒットです。0対0から1対1になります。","article":"t.92"}
},
"contest": {
"shared":{"signals":"bothAfterParry","prompt":"ネズミが最初の突きを受けたあと、間を置かずに突き返すかを見てみましょう。"},
"foil":{"title":"ネズミに1点","text":"ネズミが猫の最初の突きを受け、すぐにまっすぐ突き返しました。このリポストが猫の突き直し（レミーズ）より優先されるため、両方のランプが点いても得点はネズミだけです。","article":"t.89.5(f)"},
"epee":{"title":"両者に1点ずつ","text":"エペでは、受けた側に優先権はありません。ここでは0対0から、猫のレミーズとネズミのリポストがともに有効と記録されました。ダブルヒットで1対1です。","article":"t.92"}
},
"remise": {
"shared":{"signals":"secondTouch","prompt":"「空振り」と「着突」で止めて、猫の右腕と右足を見比べてみましょう。最初の突きのあと、腕を引いていますか？","title":"猫に1点","text":"ネズミが一歩下がり、最初の突きは届きませんでした。猫は腕を引かずにすぐ突き直し、胴に当てました。これがレミーズです。今回はネズミが反撃せず、猫だけが有効面を突いたので、どちらの種目でも猫に1点です。","article":"t.13.1"}
},
"beat": {
"shared":{"signals":"catOnly","prompt":"猫が剣を叩いた瞬間と、胴を突いた瞬間を比べてみましょう。どちらでランプが点くでしょうか。","title":"猫に1点","text":"猫はネズミの剣を叩いて上に外し、開いたところから胴を突きました。剣同士の接触では得点になりません。胴に届いたのは猫の突きだけなので、両種目とも猫に1点です。"}
},
"feint": {
"shared":{"signals":"catOnly","prompt":"最初に猫が腕を伸ばしたとき、ネズミはどう動くでしょう。二匹の剣が触れるかどうかにも注目しましょう。","title":"猫に1点","text":"猫は胸を狙うふりをして、ネズミの受けを誘いました。剣を合わせずに下からかわし、最後の突きだけが胴に届きました。フルーレでもエペでも、猫に1点です。"}
},
"thigh": {
"shared":{"prompt":"ネズミの剣の下を通った猫の剣先は、胴と脚のどちらに触れるでしょう。"},
"foil":{"signals":"legFoil","title":"白ランプ・得点なし","text":"猫の剣先が触れたのは右の太ももです。フルーレでは脚は有効面に含まれないため、猫側の白ランプが点いて攻防が止まります。","article":"t.77、t.78"},
"epee":{"signals":"legEpee","title":"赤ランプ・猫に1点","text":"エペでは脚も有効面です。猫の剣先がネズミの右の太ももに届きました。ネズミの剣先は猫に触れていないため、猫だけに1点が入ります。","article":"t.91"}
},
"forearm": {
"shared":{"prompt":"猫の剣先はネズミの鍔を越えます。最初に触れるのはどこでしょう。"},
"foil":{"signals":"armFoil","title":"白ランプ・得点なし","text":"猫が突いたのはネズミの右前腕です。フルーレでは腕は有効面に含まれません。猫側の白ランプが点き、ここで攻防が止まります。","article":"t.77、t.78"},
"epee":{"signals":"armEpee","title":"赤ランプ・猫に1点","text":"エペは腕も含めて全身が有効面です。猫の剣先はネズミの右前腕に届き、ネズミの剣先は猫に届いていないので、猫だけに1点が入ります。","article":"t.91"}
},
"counter": {
"shared":{"signals":"bothTorso","prompt":"猫が先に攻撃します。二匹の剣先と、攻撃の順番を見てみましょう。"},
"foil":{"title":"猫に1点","text":"猫が胴を狙って先に腕を伸ばし、攻撃を続けました。ネズミは剣を受けずに突いたので、猫の攻撃が優先されます。","article":"t.83、t.89.4(a)"},
"epee":{"title":"両者に1点ずつ","text":"エペには攻撃の優先権がありません。ここでは0対0から、審判器が両者の突きをともに有効と記録したため、ダブルヒットで1対1です。","article":"t.92"}
},
"riposte": {
"shared":{"signals":"mouseOnly","prompt":"ネズミが猫の剣先を外してから、胴を突き返すところに注目しましょう。","title":"ネズミに1点","text":"猫の剣先は外れ、ネズミの突きだけが猫の胴に届きました。この場面は両種目で同じ判定です。"}
},
"exchange": {
"shared":{"signals":"noHit","prompt":"猫の剣先と、後退するネズミの胴の間に注目しましょう。","title":"得点なし","text":"ネズミは一歩下がってかわしました。どちらの剣先も相手に届かず、ランプは点きません。"}
}
}
,COUNTER_COPY=["先に動き出すのはどちらでしょう。","猫が胴を狙って右腕を伸ばし、踏み込みます。","ネズミは剣を受けず、猫の攻撃中に右腕を伸ばします。","二匹の剣先が相手の胴に届きます。","ネズミは剣を引き、猫は右足を戻します。","二匹とも元の構えに戻ります。"]
;
const ART_MAP={"size":[1280,1285],"camera":[81,13],"units":365,"cat":[{"id":"tabbyTail","joint":"PELVIS","rect":[695,723,287,171],"offset":[-270.1216,-66.9056],"size":[201,119.5]},{"id":"tabbyCape","joint":"CHEST","rect":[217,723,468,256],"offset":[-269.6216,-66.1119],"size":[327,179]},{"id":"tabbyRearLeg","joint":"L_HIP","rect":[548,408,172,288],"offset":[-88.8893,-18.5306],"size":[120,201.5]},{"id":"tabbyBody","joint":"PELVIS","rect":[908,5,272,322],"offset":[-94.0906,-156.1682],"size":[190,225.5]},{"id":"tabbyLeadLeg","joint":"R_HIP","rect":[875,408,307,284],"offset":[-71.792,-11.8057],"size":[215,198.5]},{"id":"tabbyRight","joint":"R_SHOULDER","rect":[992,723,251,162],"offset":[-46.5366,2.3112],"size":[175.5,113.5]},{"id":"tabbyPaw","joint":"R_HAND","rect":[245,1000,146,98],"offset":[-61.5385,-37.4354],"size":[102,68.5]},{"id":"tabbyHead","joint":"HEAD","rect":[5,5,455,393],"offset":[-123.6216,-181.5253],"size":[318.5,274.5]}],"mouse":[{"id":"fieldTail","joint":"PELVIS","rect":[5,723,202,267],"offset":[-206.1216,-108.4056],"size":[141,186.5]},{"id":"fieldRearLeg","joint":"L_HIP","rect":[730,408,135,285],"offset":[-64.3893,-18.5306],"size":[94.5,199.5]},{"id":"fieldBody","joint":"PELVIS","rect":[5,408,240,305],"offset":[-87.5906,-146.6682],"size":[168,213]},{"id":"fieldLeadLeg","joint":"R_HIP","rect":[255,408,283,290],"offset":[-67.292,-14.8057],"size":[198,203]},{"id":"fieldRight","joint":"R_SHOULDER","rect":[5,1000,230,138],"offset":[-30.5366,13.8112],"size":[160.5,96.5]},{"id":"fieldPaw","joint":"R_HAND","rect":[401,1000,117,78],"offset":[-45.5385,-29.4354],"size":[81.5,54.5]},{"id":"fieldHead","joint":"HEAD","rect":[470,5,428,337],"offset":[-123.6216,-111.5253],"size":[299,236]}]},ART_IMAGES={"players":"assets/players.webp","hills":"assets/hills.webp","original":"assets/original.webp"};
const Fente=(()=>{
const R=typeof module==='object'&&module.exports?require('./rig-short'):ShortRig;
const {add,sub,mul,cross,dot,rad}=R;
const _q1l={name:'踏み込みと復帰',fr:'Fente',labels:['構え','右腕','踏込','着地','戻り','復帰'],landmarks:[0,.13,.28,.5,.725,1],duration:3.3};
const _q1m=['右手に剣を持ち、右足を前に構えます。','剣先を相手に向け、右腕から伸ばします。','左足で床を押し、右足を前へ。左腕は後ろへ流します。','右膝を曲げて着地し、左脚を伸ばします。','右足で床を押し、腰を戻しながら右足を引きます。','右腕を戻し、元の構えに復帰します。'];
function locate(v){
const _q1n=[.035,.133,.38,.55,.91].filter(a=>v>=a).length;
return {t:v,back:'fente',index: _q1n,short:_q1l.labels[_q1n],hint:_q1m[_q1n]};
}
function sample(profile,t,cam,aim=0){
const p=R.sample(profile,t<.5?'lunge':'recover',t<.5?t*2:t*2-1),j=p.j;
const {extend:e,free:f,lean}=p.pose;
const u=R.unit([.028,.218,-1]),n=cam.toward,a=-rad(11.7*e+aim*(1-(1-e)**4));
const axis=add(add(mul(u,Math.cos(a)),mul(cross(n,u),Math.sin(a))),mul(n,dot(n,u)*(1-Math.cos(a))));
const at=d=>add(j.R_WRIST,mul(axis,d)),D=p.dimensions;
j.R_HAND=at(D.hand);
Object.assign(p.sword,{axis,origin:j.R_HAND,guard:at(D.hand+D.guardOffset),tip:at(D.hand+D.guardOffset+D.blade),pommel:at(D.hand+D.guardOffset-D.handle)});
p.art={fente:true,arm:-a,torso:rad(-lean),head:rad(-lean*.3),cape:rad(29*f),tail:rad((profile==="cat"?-4:-20)*f),free:f};
return p;
}
function freeArm(c,p){
const f=p.pose.art.free;if(!f)return;
const j=p.j,cat=p.profile==='cat',a=j.L_SHOULDER,b=j.L_ELBOW,d=j.L_WRIST,h=j.L_HAND;
const mid=(u,v,k=.5)=>[u[0]+(v[0]-u[0])*k,u[1]+(v[1]-u[1])*k];
const _q1o=(u,v)=>{const x=v[0]-u[0],y=v[1]-u[1],l=Math.hypot(x,y)||1;return [-y/l,x/l]};
const _q1p=(v,n,w)=>[v[0]+n[0]*w,v[1]+n[1]*w];
const base=mid(a,j.CHEST,cat?.68:.51),top=mid(a,b,.32),fore=mid(b,d,.46);
const _q1q=cat?[29,31,23,20,14]:[18,20,15.5,13,9.5];
const _q1r=[base,top,b,fore,d],_q1s=[_q1o(base,top),_q1o(base,b),_q1o(top,fore),_q1o(b,d),_q1o(b,h)];
const edge=sign=>_q1r.map((v,i)=>_q1p(v,_q1s[i],_q1q[i]*sign));
const _q1t=edge(1),_q1u=edge(-1);
const dir=_q1o(b,h),_q1v=[dir[1],-dir[0]];
const paw=(x,y)=>_q1p(_q1p(d,_q1v,x),dir,y*(cat?1:.74));
function follow(list){
for(let i=1;i<list.length-1;i++)c.quadraticCurveTo(...list[i],...mid(list[i],list[i+1]));
c.lineTo(...list[list.length-1]);
}
c.save();
c.globalAlpha*=R.clamp((f-.08)/.23);
if(cat){c.beginPath();c.rect(a[0]-260,a[1]-10,390,210);c.clip()}
if(cat){
c.save();c.translate(...a);
const _q1w=c.createRadialGradient(-10,32,4,0,26,37);
_q1w.addColorStop(0,'#c29a6c');_q1w.addColorStop(.68,'#a17a54');_q1w.addColorStop(1,'#78563d');
c.fillStyle=_q1w;
c.beginPath();c.moveTo(-29,34);c.bezierCurveTo(-27,4,-8,-7,19,0);
c.quadraticCurveTo(41,6,40,43);c.lineTo(10,58);c.quadraticCurveTo(-16,59,-29,34);c.fill();
c.restore();
}
c.lineCap='round';c.lineJoin='round';
c.beginPath();c.moveTo(..._q1t[0]);follow(_q1t);
c.bezierCurveTo(...paw(11,13),...paw(14,19),...paw(25,16));
c.bezierCurveTo(...paw(33,15),...paw(36,11),...paw(35,6));
c.bezierCurveTo(...paw(42,4),...paw(41,-5),...paw(36,-6));
c.bezierCurveTo(...paw(36,-13),...paw(28,-16),...paw(20,-15));
c.quadraticCurveTo(...paw(7,-13),..._q1u[4]);
follow(_q1u.slice().reverse());
c.quadraticCurveTo(...mid(base,j.CHEST,1.5),..._q1t[0]);c.closePath();
const grad=c.createLinearGradient(...base,...d);
const hues=cat?['#866042','#bd9064','#d5ad7b','#e1c393','#f4e6d0']:['#5d574f','#786e62','#93897c','#aea193','#dfcec0'];
[0,.37,.67,.84,1].forEach((v,i)=>grad.addColorStop(v,hues[i]));
c.fillStyle=grad;c.fill();c.strokeStyle='#30251e';c.lineWidth=cat?2.9:2.45;c.stroke();c.clip();
const wash=c.createLinearGradient(..._q1p(fore,dir,-_q1q[3]),..._q1p(fore,dir,_q1q[3]));
wash.addColorStop(0,'#402e2344');wash.addColorStop(.3,'#4126180b');wash.addColorStop(.75,'#fff6df42');wash.addColorStop(1,'#77583c20');
c.fillStyle=wash;c.fill();
let seed=4321;
const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
if(cat)for(const u of [.12,.43,.71]){
const _q1x=mid(b,d,u),r=22-8*u;
for(let i=0;i<13;i++){
const x=(rand()-.5)*13;
const v=_q1p(_q1x,_q1v,x);
c.beginPath();c.moveTo(..._q1p(v,dir,r*(.9+rand()*.25)));
c.quadraticCurveTo(..._q1p(v,_q1v,6),..._q1p(_q1p(v,dir,-r*(.05+rand()*.54)),_q1v,1+rand()*4));
c.strokeStyle='#77442429';c.lineWidth=1+rand()*2;c.stroke();
}
}
if(cat){
const _q1y=_q1o(a,b),_q1z=[_q1y[1],-_q1y[0]];
for(const u of [.36,.62,.82])for(let i=0;i<12;i++){
const _q20=_q1p(mid(a,b,u),_q1z,(rand()-.5)*10);
const _q21=25-5*u;
c.beginPath();c.moveTo(..._q1p(_q20,_q1y,_q21*(.7+rand()*.35)));
c.quadraticCurveTo(..._q1p(_q1p(_q20,_q1y,5),_q1z,3+rand()*5),
..._q1p(_q1p(_q20,_q1y,-_q21*(.25+rand()*.35)),_q1z,2+rand()*6));
c.strokeStyle='rgba(111,70,42,.15)';c.lineWidth=.7+rand()*1.8;c.stroke();
}
for(let i=0;i<100;i++){
const u=rand(),v=_q1p(mid(a,b,u),_q1y,(rand()-.5)*49);
c.beginPath();c.moveTo(...v);c.lineTo(..._q1p(_q1p(v,_q1z,3+rand()*7),_q1y,rand()*2-1));
c.strokeStyle=i%2?'#fff6dc29':'#573a241e';c.lineWidth=.5+rand();c.stroke();
}
}
for(let i=0;i<155;i++){
const u=rand(),v=_q1p(mid(b,d,u),dir,(rand()-.5)*(45-u*16));
c.beginPath();c.moveTo(...v);c.lineTo(..._q1p(_q1p(v,_q1v,2+rand()*7),dir,rand()*3-1.5));
c.strokeStyle=i%2?'#fff6dc20':'#4c392117';c.lineWidth=.5+rand();c.stroke();
}
c.strokeStyle='#4c392c';c.lineWidth=cat?2:1.7;
for(const y of [-6,6]){
c.beginPath();c.moveTo(...paw(36,y));c.quadraticCurveTo(...paw(33,y*.65),...paw(27,y*.8));c.stroke();
}
c.restore();
}
function collar(c,p){
const f=p.pose.art.free;
if(!f||p.profile!=='cat')return;
const [x,y]=p.j.L_SHOULDER;
c.save();c.translate(x,y);c.globalAlpha*=Math.min(1,f*3);
c.lineCap='round';c.lineJoin='round';
const fur=c.createRadialGradient(5,17,1,3,20,31);
fur.addColorStop(0,"#e0c5a4");fur.addColorStop(.5,"#d4b18ddc");fur.addColorStop(1,"#b0895e00");
c.fillStyle=fur;c.fillRect(-30,-1,68,54);
for(let i=0;i<18;i++){
const t=i/18,u=6-25*t*t,v=8+34*t;
c.beginPath();c.moveTo(u+2*Math.sin(i),v);c.lineTo(u-2-4*t,v+5+i%4);
c.strokeStyle=i%3?'#76533599':'#f8e0b988';c.lineWidth=1.3;c.stroke();
}
const g=c.createLinearGradient(0,-9,4,19);
g.addColorStop(0,'#61584b');g.addColorStop(.32,'#aaa392');g.addColorStop(.55,'#c5bdae');g.addColorStop(.73,'#80796e');g.addColorStop(1,'#39332d');
c.fillStyle=g;
c.beginPath();c.moveTo(-42,23);c.bezierCurveTo(-22,12,-16,-8,7,-10);
c.quadraticCurveTo(20,-10,41,5);c.quadraticCurveTo(15,-1,1,12);
c.quadraticCurveTo(-14,22,-42,23);c.fill();
function seam(path,color,w){
c.beginPath();c.moveTo(...path.slice(0,2));c.bezierCurveTo(...path.slice(2));
c.strokeStyle=color;c.lineWidth=w;c.stroke();
}
seam([-38,20,-16,6,-11,-17,19,-7],'#322b24bc',1.8);
seam([-22,13,-6,1,6,-11,23,-4],'#e8e3d469',2.7);
seam([-36,23,-6,16,-4,-6,38,4],'#302923d0',1.9);
seam([-12,16,3,10,11,4,24,6],'#4f4438a6',1.5);
c.restore();
}
return {sample,track: _q1l,locate,freeArm,collar};
})();
if(typeof module==='object'&&module.exports)module.exports=Fente;
const Esquive=(()=>{
const R=typeof module==='object'&&module.exports?require('./rig-short'):ShortRig;
const {rad,add,mul,dot,cross,unit}=R;
const _q22={name:'上体でかわす',fr:'Esquive',labels:['構え','重心','回避','戻り','復帰'],landmarks:[0,.29,.51,.73,1],duration:R.MOTIONS.find(m=>m.id==='evade').duration};
const _q23=['右足を前に構え、剣先を相手に向けます。','両足を動かさず、膝を曲げて腰を後ろへ引きます。','相手を見たまま、上体を後ろへ引いてかわします。','腰と上体を一緒に戻します。','最初の構えに戻り、次の動きに備えます。'];
function locate(t){
const _q24=[.12,.415,.56,.90].filter(x=>t>=x).length;
return {t,back:'evade',index: _q24,short:_q22.labels[_q24],hint:_q23[_q24]};
}
function sample(profile,t,cam){
const p=R.sample(profile,'evade',t),j=p.j,q=p.pose.evade;
const D=p.dimensions,n=cam.toward,u=unit([.028,.218,-1]),a=-rad(4)*q;
const axis=add(add(mul(u,Math.cos(a)),mul(cross(n,u),Math.sin(a))),mul(n,dot(n,u)*(1-Math.cos(a))));
const at=d=>add(j.R_WRIST,mul(axis,d));
j.R_HAND=at(D.hand);
Object.assign(p.sword,{axis,origin:j.R_HAND,guard:at(D.hand+D.guardOffset),tip:at(D.hand+D.guardOffset+D.blade),pommel:at(D.hand+D.guardOffset-D.handle)});
const lag=R.motion('evade',Math.max(0,t-.055)).evade;
p.art={evade:true,arm:-a,torso:rad(-18*q),head:rad((profile==='cat'?-2:1.2)*q),cape:rad(2*q+5*(lag-q)),tail:rad((profile==='cat'?-19:5)*lag)};
return p;
}
function shoulder(c,p){
const q=p.pose.pose.evade;if(!q||p.profile!=='cat')return;
c.save();c.translate(...p.j.L_SHOULDER);c.globalAlpha*=Math.min(1,q*1.8);
const g=c.createLinearGradient(0,5,20,37);
g.addColorStop(0,'#725439');g.addColorStop(.35,'#b69370');g.addColorStop(.72,'#d3b797da');g.addColorStop(1,'#dfc5a400');
c.fillStyle=g;c.beginPath();c.moveTo(-4,43);c.bezierCurveTo(-3,21,5,7,15,2);
c.quadraticCurveTo(26,9,32,49);c.quadraticCurveTo(6,55,-6,43);c.fill();
c.beginPath();c.moveTo(-4,44);c.quadraticCurveTo(-1,15,13,4);c.strokeStyle='#483120b0';c.lineWidth=1.7;c.stroke();
for(let i=0;i<13;i++){
const x=i*1.5-2,y=35-i*1.8+Math.sin(i)*4;
c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y-7);c.lineWidth=1.15;c.strokeStyle=i%2?'#81543373':'#f2d6b35a';c.stroke();
}
c.restore();
}
return {track: _q22,locate,sample,shoulder};
})();
if(typeof module==='object'&&module.exports)module.exports=Esquive;
const FurFinish=(()=>{
function paint(c,w,h,part){
const im=c.getImageData(0,0,w,h),d=im.data;
let seed=27183+w*11+h;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
for(let y=0;y<h;y++)for(let x=0;x<w;x++){
const i=(y*w+x)*4,l=(d[i]+d[i+1]+d[i+2])/3;
if(d[i+3]<120||l<48)continue;
const edge=Math.min(1,(l-48)/85),_q25=(rnd()-.5)*5+1.8*Math.sin(x*.38+y*.67)*Math.sin(y*.14);
const bib=part==='Body'?Math.exp(-(((x/w-.78)/.25)**2+((y/h-.47)/.4)**2))*.13:0;
for(let j=0;j<3;j++)d[i+j]+=edge*(_q25+bib*([238,233,220][j]-d[i+j]));
}
c.putImageData(im,0,0);
c.save();c.globalCompositeOperation='source-atop';c.lineCap='round';
const n=Math.round(w*h/89);
for(let i=0;i<n;i++){
const x=rnd()*w,y=rnd()*h,k=(Math.floor(y)*w+Math.floor(x))*4;
const l=(d[k]+d[k+1]+d[k+2])/3;
if(d[k+3]<185||l<75||l>231)continue;
const dy=2+rnd()*6,dx=(part==='Body'?(w*.55-x)*.025:1)+rnd()*2-1;
c.strokeStyle=i%3===0?'rgba(65,55,43,.11)':'rgba(255,247,225,.14)';
c.lineWidth=.45+rnd()*.8;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+dx*.6+1,y+dy*.44,x+dx,y+dy);c.stroke();
}
c.restore();
}
return {paint};
})();
if(typeof module==='object'&&module.exports)module.exports=FurFinish;
const Duel=(()=>{
const node=typeof module==='object'&&module.exports;
const R=node?require('./rig-short'):ShortRig;
const A=node?require('./original/atlas.json'):ART_MAP;
const S=node?require('./ink-skin'):null,F=node?require('./fur-finish'):null;
const cam=R.camera(...A.camera),{sub,add,mul,dot,cross,rad,unit,len}=R;
const _q26={name:'対戦の構え',fr:'En garde'};
const hint='どちらも右手に剣を持ち、右足が前です。ネズミの手前に見える腕は、空いている左腕です。';
function bend(a,b,thigh,shin,pole=[0,0,-1]){
const v=sub(b,a),d=len(v),axis=unit(v);
const x=(thigh*thigh-shin*shin+d*d)/(2*d);
if(x*x>thigh*thigh+1e-10)throw Error('Heel out of reach');
const dir=unit(sub(pole,mul(axis,dot(axis,pole))));
return add(add(a,mul(axis,x)),mul(dir,Math.sqrt(Math.max(0,thigh*thigh-x*x))));
}
function turn(v){return [-v[0],v[1],-v[2]]}
function balance(j,profile,f=0){
const near=profile==='mouse',sign=near?1:-1,k=R.PROFILES[profile].scale/A.units;
const rest={...j};
let _q27='L_SHOULDER';
for(const [child,dx,dy] of (near?[['L_ELBOW',62,37],['L_WRIST',68,-10],['L_HAND',25,9]]:
[['L_ELBOW',46+26*f,46-4*f],['L_WRIST',48+27*f,-8+33*f],['L_HAND',18+6*f,6+f]])){
const len=Math.hypot(...sub(rest[child],rest[_q27]));
const _q28=Math.sqrt(len*len-k*k*(dx*dx+dy*dy));
const _q29=add(mul(cam.right,sign*dx*k),mul(cam.up,-dy*k));
j[child]=add(j[_q27],add(_q29,mul(cam.toward,sign*_q28)));
_q27=child;
}
}
function nearArm(c,j,swing=0){
c.save();c.translate(...j.L_SHOULDER);c.rotate(swing);
c.lineJoin='round';c.lineCap='round';
const _q2a=()=>{c.beginPath();c.moveTo(-15,8);
c.bezierCurveTo(-10,26,31,51,58,51);
c.bezierCurveTo(78,52,106,39,129,36);
c.bezierCurveTo(139,36,144,42,149,46);
c.bezierCurveTo(154,49,157,45,152,40);
c.bezierCurveTo(160,47,165,43,159,37);
c.bezierCurveTo(166,42,170,37,163,31);
c.bezierCurveTo(155,24,141,18,129,18);
c.bezierCurveTo(108,16,81,22,65,21);
c.bezierCurveTo(50,19,36,-5,13,-12);};_q2a();
const g=c.createLinearGradient(47,2,39,47);
for(const [t,col] of [[0,'#a9a398'],[.36,'#918a80'],[.73,'#827a71'],[1,'#645e57']])g.addColorStop(t,col);
c.fillStyle=g;c.fill();c.save();c.clip();
const wash=c.createLinearGradient(15,20,156,26);
wash.addColorStop(0,'#f7e9d906');wash.addColorStop(.65,'#ead9c548');wash.addColorStop(.88,'#ebd6c0cd');wash.addColorStop(1,'#ecd0bc');
c.fillStyle=wash;c.fillRect(-20,-18,200,80);
for(let i=0;i<135;i++){
const x=(i*43)%128,y=(i*i*71+17*i)%63-8;
c.strokeStyle=i%3?'#f7ecdb16':'#322c2424';c.lineWidth=.7+i%4*.29;
c.beginPath();c.moveTo(x,y);c.lineTo(x+4+i%7,y+(x<54?4:-1.5));c.stroke();
}
c.restore();_q2a();c.strokeStyle='#29241f';c.lineWidth=2.9;c.stroke();
c.beginPath();c.moveTo(149,38);c.lineTo(152,40);c.moveTo(159,37);c.lineTo(154,33);
c.moveTo(65,21);c.quadraticCurveTo(60,21,58,24);
c.lineWidth=1.45;c.stroke();c.restore();
}
function mouse(t=0){
const pose=R.sample('mouse','retreat',t),q=pose.sword,D=pose.dimensions;
const j=pose.j=Object.fromEntries(Object.entries(pose.j).map(([k,v])=>[k,turn(v)]));
const axis=unit(turn([.028,.425,-1])),at=d=>add(j.R_WRIST,mul(axis,d));
j.R_HAND=at(D.hand);
Object.assign(q,{axis,origin:j.R_HAND,guard:at(D.hand+D.guardOffset),tip:at(D.hand+D.guardOffset+D.blade),pommel:at(D.hand+D.guardOffset-D.handle)});
pose.forward=turn(pose.forward);pose.headForward=turn(pose.headForward);pose.chestForward=turn(pose.chestForward);
balance(j,'mouse');
const _q2b=v=>cam.project(v).slice(0,2).map(x=>x*A.units/R.PROFILES.mouse.scale);
const _q2c=Object.fromEntries(Object.entries(j).map(([id,v])=>[id,_q2b(v)]));
const _q2d=Object.fromEntries(['origin','guard','tip','pommel'].map(id=>[id,_q2b(q[id])]));
const arc=(a,b)=>Math.sin(Math.PI*R.clamp((t-a)/(b-a)))**2;
pose.art={free:1,t,tail:rad(4*arc(.15,.65)-2*arc(.5,.98)),head:rad(.8*arc(.14,.62)-.45*arc(.50,.96))};
return {j:_q2c,sword: _q2d,profile:'mouse',pose};
}
function layout(mode,small){
const z=small?.39:.8;
if(mode==='mouse')return {mode,w:940,h:620,duel:true,figures:[{profile:'mouse',x:524,y:548,zoom:1.04}]};
if(mode==='cat')return {mode,w:940,h:650,duel:true,figures:[{profile:'cat',x:312,y:578,zoom:1}]};
const _q2e=small?726:768;
const _q2f=cam.project([0,0,_q2e/cam.right[2]])[1];
return {mode,w:1460,h:668,duel:true,figures:[{profile:'cat',x:353,y:581,zoom:1},{profile:'mouse',x:353+_q2e,y:581+_q2f,zoom:z}]};
}
const _q2g=new WeakMap();
function part(c,img,l,p,rest){
const id=l.id.slice(5),key=l.joint;
if(id==='RearLeg')l={...l,rect:[730,408,135,285]};
const from=rest.j[key],to=p.j[key];
let _q2h=0,_q2i=1,_q2j=0;
if(id==='Right'){_q2h=-.135;_q2i=.934}
if(id==='LeadLeg'){_q2h=-.07;_q2i=.98}
if(id==='RearLeg'){_q2h=.085;_q2i=1.096}
if(id==='Paw')_q2j=rad(-16)+(p.pose.art.blade||0);
if(id==='Head')_q2j=rad(-10)+p.pose.art.head;
if(id==='Tail')_q2j=rad(21)+p.pose.art.tail;
let _q2k=_q2g.get(img);if(!_q2k){_q2k={};_q2g.set(img,_q2k)}
if(!_q2k[id]){
const [x,y,w,h]=l.rect,im=(S||InkSkin).surface(w,h),b=im.getContext('2d');
b.drawImage(img,x,y,w,h,0,0,w,h);
b.globalCompositeOperation='source-atop';
if(['Right','LeadLeg','Paw'].includes(id)){
b.fillStyle='#352c2331';b.fillRect(0,0,w,h);
}
if(id==='Body'){
const g=b.createLinearGradient(0,0,w,h*.15);
g.addColorStop(0,'#736c6305');g.addColorStop(.54,'#80797138');g.addColorStop(1,'#756e6460');
b.fillStyle=g;b.fillRect(0,0,w,h);
}
if(['Body','Right','LeadLeg','RearLeg'].includes(id))(F||FurFinish).paint(b,w,h,id);
if(id==='RearLeg'||id==='Body'){
const g=b.createLinearGradient(0,0,0,h);
if(id==='RearLeg'){g.addColorStop(0,'transparent');g.addColorStop(.23,'black')}
else{g.addColorStop(.78,'black');g.addColorStop(1,'transparent')}
b.globalCompositeOperation='destination-in';b.fillStyle=g;b.fillRect(0,0,w,h);
}
_q2k[id]=im;
}
c.save();c.translate(...to);c.rotate(_q2j);
c.transform(-1,_q2h,0,_q2i,0,0);
if(id==='Right'&&p.pose.art.moving){
const skin=S||InkSkin,im=_q2k[id],x=l.x-from[0],y=l.y-from[1];
if(!_q2k.arm)_q2k.arm=skin.bind({...l,x,y,rect:[0,0,im.width,im.height]},im);
const _q2l=(j,k)=>{const [u,v]=sub(j[k],j[key]);return [-u,(v+u*_q2h)/_q2i]};
const e=_q2l(_q2p.j,'R_ELBOW'),w=_q2l(_q2p.j,'R_WRIST');
const E=_q2l(p.j,'R_ELBOW'),W=_q2l(p.j,'R_WRIST');
const tr=[null,null,null,[1,0,0,1,W[0]-w[0],W[1]-w[1]]];
function move(v,a,b,A,B){
const u=sub(b,a),k=sub(B,A),h=sub(v,a),d=dot(u,u);
const s=dot(h,u)/d,t=(u[0]*h[1]-u[1]*h[0])/d;
return add(A,[s*k[0]-t*k[1],s*k[1]+t*k[0]]);
}
tr.mapLeg=(u,v)=>{
const pt=[u,v],z=[0,0],mix=R.clamp((u+.63*(v-e[1])-e[0]+32)/64);
return R.lerp(move(pt,z,e,z,E),move(pt,e,w,E,W),mix*mix*(3-2*mix));
};
skin.paint(c,_q2k.arm,tr);
}else if(id.endsWith('Leg')&&(p.pose.art.step||p.pose.art.t>.10&&p.pose.art.t<.86)){
const skin=S||InkSkin,im=_q2k[id],side=key[0]+'_';
const x=l.x-from[0],y=l.y-from[1];
if(!_q2k[id+'Mesh'])_q2k[id+'Mesh']=skin.bind({...l,x,y,rect:[0,0,im.width,im.height]},im);
const base=_q2p.j,inv=(u,v)=>[-u,(v+_q2h*u)/_q2i];
const _q2m=k=>{
const a=sub(base[side+k],base[key]),b=sub(p.j[side+k],to);
return inv(b[0]-a[0],b[1]-a[1]);
};
const knee=_q2m('KNEE'),foot=_q2m('ANKLE');
const a=inv(...sub(base[side+'ANKLE'],base[key])),b=inv(...sub(base[side+'KNEE'],base[key]));
const tr=[null,null,null,[1,0,0,1,...foot]];
tr.mapLeg=(u,v)=>{
const f=R.clamp((v-b[1])/(a[1]-b[1]));
const h=R.clamp((u*b[0]+v*b[1])/(b[0]**2+b[1]**2));
const k=(1-f)*h;
return [u+k*knee[0]+f*foot[0],v+k*knee[1]+f*foot[1]];
};
skin.paint(c,_q2k[id+'Mesh'],tr);
}else c.drawImage(_q2k[id],l.x-from[0],l.y-from[1],...l.size);
c.restore();
}
function guide(c,p,zoom,stroke,dot){
const j=p.j,_q2n={R:'#1264b8',L:'#bf392c',C:'#655c4f'};
c.save();
for(const e of R.edges){
const a=j[e.parent],b=j[e.child];
c.setLineDash(['R_ELBOW','R_KNEE'].includes(e.child)?[8,5]:[]);
stroke(c,a,b,'#fffff6',9);stroke(c,a,b,_q2n[e.side]||_q2n.C,4.5);
}
c.setLineDash([]);
for(const [id,v] of Object.entries(j)){dot(c,v,7,'#fffdf7');dot(c,v,5,_q2n[id[1]==='_'?id[0]:'C'])}
c.lineJoin='round';c.font='700 '+Math.min(50,26/zoom)+'px "Noto Sans CJK JP",sans-serif';
for(const [id,dx,dy,txt] of [['R_HAND',-56,76,'右手'],['R_TOE',-72,-56,'右足'],['L_ANKLE',80,-40,'左足'],['L_HAND',40,58,'左手']]){
const v=j[id],end=add(v,[dx,dy]),_q2o=_q2n[id[0]];
stroke(c,v,end,'#fffcf5',6);stroke(c,v,end,_q2o,2.4);
c.textAlign=dx<0?'right':'left';c.textBaseline='middle';c.lineWidth=7;c.strokeStyle='#fffcf5';c.fillStyle=_q2o;
const x=end[0]+Math.sign(dx)*7;c.strokeText(txt,x,end[1]);c.fillText(txt,x,end[1]);
}
c.restore();
}
const _q2p=mouse();
function draw(c,fig,img,bones,rest,ground,stroke,dot,t=0,posed=null){
const p=posed||mouse(t),j=p.j,q=p.sword;
c.save();c.translate(fig.x,fig.y);c.scale(fig.zoom,fig.zoom);
const _q2q={..._q2p.j,L_HEEL:_q2p.j.L_TOE},tr=p.pose.pose;
ground(c,true,_q2q,{...tr,travelR:-tr.travelR,travelL:-tr.travelL},t>0);
const _q2r=Math.abs(c.getTransform().a);
stroke(c,q.guard,q.tip,'#211f1a',Math.max(4.5,1.6/_q2r));
if(_q2r>.5)stroke(c,q.guard,q.tip,'#fffdf3',1.6);
dot(c,q.tip,3.1,'#211f1a');
const _q2s=id=>part(c,img,rest.layers.find(l=>l.id==='field'+id),p,rest);
for(const id of ['LeadLeg','Right','Paw','Body','Tail','RearLeg'])_q2s(id);
nearArm(c,p.j,p.pose.art.swing);_q2s('Head');
if(bones)guide(c,p,fig.zoom,stroke,dot);
c.restore();
}
return {bend,balance,mouse,layout,draw,track: _q26,hint,turn};
})();
if(typeof module==='object'&&module.exports)module.exports=Duel;
const Exchange=(()=>{
const node=typeof module==='object'&&module.exports;
const D=node?require('./duel'):Duel;
const R=node?require('./rig-short'):ShortRig;
const _q2t={name:'踏み込みと回避',fr:'Fente · Rompre',labels:['構え','右腕','後退','回避','戻り','復帰'],landmarks:[0,.12,.25,.46,.74,1],duration:3.3};
const _q2u=['猫とネズミが右足を前にして構えます。','猫は右腕を先に伸ばし、剣先を胴に向けます。','猫が右足で踏み込み、ネズミは左足から下がります。','ネズミが右足を引き、剣先が胴に届きません。','猫は右足で床を押し、元の位置へ戻ります。','猫は構えに戻り、ネズミは一歩下がった位置に残ります。'];
function locate(t){
const _q2v=[.035,.134,.38,.55,.94].filter(x=>t>=x).length;
return {t,back:false,index: _q2v,short:_q2t.labels[_q2v],hint:_q2u[_q2v]};
}
const _q2w=t=>R.clamp((t-.072)/.355);
function layout(mode,small=false){
const _q2x=D.layout(mode,small);
_q2x.exchange=true;_q2x.small=small;
if(mode==='both'){
const _q2y=(small?683:754)-(_q2x.figures[1].x-_q2x.figures[0].x);
const cam=R.camera(...(node?require("./original/atlas.json"):ART_MAP).camera);
_q2x.figures[0].x-=_q2y/2;
_q2x.figures[1].x+=_q2y/2;
_q2x.figures[1].y+=cam.project([0,0,_q2y/cam.right[2]])[1];
}else if(mode==='cat'){_q2x.w=1100;_q2x.figures[0].x=337}
return _q2x;
}
return {track: _q2t,locate,retreat: _q2w,layout};
})();
if(typeof module==='object'&&module.exports)module.exports=Exchange;
const Riposte=(()=>{
const node=typeof module==='object'&&module.exports;
const R=node?require('./rig-short'):ShortRig,D=node?require('./duel'):Duel;
const _q2z=node?require('./original/atlas.json'):ART_MAP,cam=R.camera(..._q2z.camera);
const {add,sub,mul,dot,cross,rad,clamp}=R;
const _q30={name:'パラード・リポスト',fr:'Parade · Riposte',duration:4.2,labels:['構え','攻撃','受け','反撃','戻り','復帰'],landmarks:[0,.125,.25,.59,.8,1]};
const _q31=['猫とネズミが右足を前にして構えます。','猫が右腕を伸ばし、右足で踏み込みます。','パラード　ネズミが剣で受け、猫の剣先を上へ外します。','リポスト　ネズミが右腕を伸ばして踏み込み、猫の胴を突きます。','ネズミが剣を引き、猫が右足を戻します。','二匹とも元の構えに戻ります。'];
function locate(t){
const _q32=[.035,.16,.413,.67,.95].filter(x=>t>=x).length;
return {t,back:false,index: _q32,short:_q30.labels[_q32],hint:_q31[_q32]};
}
function layout(mode){
const _q33=D.layout(mode,false);_q33.h+=34;for(const f of _q33.figures)f.y+=34;_q33.riposte=true;
if(mode==='both'){
const [a,b]=_q33.figures,_q34=745;
a.x=402;b.x=a.x+_q34;b.y=a.y+cam.project([0,0,_q34/cam.right[2]])[1];
}else if(mode==='cat'){_q33.w=1100;_q33.figures[0].x=337}
else _q33.figures[0].x=633;
return _q33;
}
const ease=(t,a,b)=>{const x=clamp((t-a)/(b-a));return x*x*(3-2*x)};
function phase(t){
const arc=(a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
return {lunge:t<.4?t:t<.67?.4+(t-.4)*.5:.535+(t-.67)*(.465/.33),
deflect:arc(.157,.344,.745,.95),block:arc(.13,.35,.397,.56),reach:arc(.41,.58,.659,.814)};
}
function rotate(v,degrees){
const a=-rad(degrees),n=cam.toward;
return add(add(mul(v,Math.cos(a)),mul(cross(n,v),Math.sin(a))),mul(n,dot(n,v)*(1-Math.cos(a))));
}
function arm(p,upper,fore,blade){
const j=p.j,q=p.sword,_q35=sub(j.R_WRIST,j.R_ELBOW),old=j.R_WRIST;
j.R_ELBOW=add(j.R_SHOULDER,rotate(sub(j.R_ELBOW,j.R_SHOULDER),upper));
j.R_WRIST=add(j.R_ELBOW,rotate(_q35,fore));
for(const id of ['guard','tip','origin','pommel'])q[id]=add(j.R_WRIST,rotate(sub(q[id],old),blade));
q.axis=rotate(q.axis,blade);j.R_HAND=q.origin;
}
function guardDistance(p){
const {j,dimensions:d,pose:m}=p;
const _q36=clamp(m.travelR/(.47*R.LEG));
const k=1-ease(_q36,0,.86);
if(!k)return;
const _q37=[0,0,.11*k],foot=[0,0,.082*k];
for(const key of Object.keys(j)){
if(/^[RL]_(KNEE|ANKLE|HEEL|TOE)$/.test(key))continue;
j[key]=add(j[key],_q37);
}
for(const key of ['R_ANKLE','R_HEEL','R_TOE'])j[key]=add(j[key],foot);
j.R_KNEE=D.bend(j.R_HIP,j.R_ANKLE,d.thigh,d.shin,[0,0,-1]);
j.L_KNEE=D.bend(j.L_HIP,j.L_ANKLE,d.thigh,d.shin,[-.976,0,.218]);
for(const key of ['origin','guard','tip','pommel'])p.sword[key]=add(p.sword[key],_q37);
p.art.setback=k;
}
function cat(p,v){
guardDistance(p);
if(v.counter){
const e=p.pose.extend+(v.invite||0)*(1-p.pose.extend),base=R.sample('cat','guard').j,j=p.j;
if(v.remise||v.sway){
const lean=v.sway||8*v.second;
for(const key of Object.keys(j)){
if(/HIP|KNEE|HEEL|ANKLE|TOE|PELVIS/.test(key))continue;
j[key]=add(j.PELVIS,rotate(sub(j[key],j.PELVIS),lean));
}
p.art.torso+=rad(lean);p.art.head+=rad(lean*.32);
}
function segment(a,b,angle,depth){
const d=sub(base[b],base[a]),len=R.len(d);
const _q38=Math.atan2(-dot(d,cam.up),dot(d,cam.right));
const turn=.59*e+.41*v.depth;
let yaw=Math.asin(dot(d,cam.toward)/len)*(1-turn)+rad(depth+18*(v.clear||0)-(v.remise?10+8*v.second:0))*turn;
let _q39=rad((v.low||0)+(v.drawBack||0)*(a==='R_SHOULDER'?32:15))+_q38*(1-e)+rad(angle)*e-rad(9)*Math.sin(Math.PI*v.depth);
if(v.fold!=null){
const home=Math.asin(dot(d,cam.toward)/len),_q3a=rad(depth-18*.523);
yaw=_q3a*(1-v.fold)+home*v.fold;
_q39=rad(angle)*(1-v.fold)+_q38*v.fold-rad((v.parryReturn||0)*(a==="R_SHOULDER"?6.4:7.8));
if(v.rebend){
yaw+=rad(v.rebend*(a==="R_SHOULDER"?-14:6));
_q39+=rad(v.rebend*(a==="R_SHOULDER"?84:-24));
}
if(v.lowLine) _q39+=rad(4*v.lowLine);
if(v.travel!=null)_q39-=rad(4*v.run+17*v.carry);
}
const dir=add(mul(cam.right,Math.cos(_q39)),mul(cam.up,-Math.sin(_q39)));
j[b]=add(j[a],mul(add(mul(dir,Math.cos(yaw)),mul(cam.toward,Math.sin(yaw))),len));
}
segment('R_SHOULDER','R_ELBOW',26,67);
segment('R_ELBOW','R_WRIST',11,59);
if(v.spread){
const _q3b=v.spread*(v.feint||v.beat?.82*e+.18*v.depth:.25*e+.75*v.depth)-(v.guardPull||0),k=_q2z.units/R.PROFILES.cat.scale;
for(const [a,b] of [['R_SHOULDER','R_ELBOW'],['R_ELBOW','R_WRIST']]){
const d=sub(j[b],j[a]),len=R.len(d),_q3c=len/(p.dimensions.upperArm+p.dimensions.forearm);
let x=dot(d,cam.right)+_q3b*_q3c/k,y=dot(d,cam.up)-_q3b*_q3c*.03563/k;
const norm=Math.hypot(x,y),_q3d=.985*len;
if(norm>_q3d){x*=_q3d/norm;y*=_q3d/norm}
const z=Math.sign(dot(d,cam.toward))*Math.sqrt(Math.max(0,len*len-x*x-y*y));
const next=add(j[a],add(add(mul(cam.right,x),mul(cam.up,y)),mul(cam.toward,z)));
if(b==='R_ELBOW')j.R_WRIST=add(j.R_WRIST,sub(next,j[b]));
j[b]=next;
}
const _q3e=sub(j.R_WRIST,j.R_SHOULDER),_q3f=Math.hypot(dot(_q3e,cam.right),dot(_q3e,cam.up));
const cap=(v.feint||v.beat?150:110)/k,_q3g=Math.min(1,cap/_q3f);
if(_q3g<1)for(const [a,b] of [['R_SHOULDER','R_ELBOW'],['R_ELBOW','R_WRIST']]){
const d=sub(j[b],j[a]),len=R.len(d),x=dot(d,cam.right)*_q3g,y=dot(d,cam.up)*_q3g;
const z=Math.sign(dot(d,cam.toward))*Math.sqrt(Math.max(0,len*len-x*x-y*y));
const next=add(j[a],add(add(mul(cam.right,x),mul(cam.up,y)),mul(cam.toward,z)));
if(b==='R_ELBOW')j.R_WRIST=add(j.R_WRIST,sub(next,j[b]));
j[b]=next;
}
}
const _q3h=rad(v.fold==null?22*e+v.tip+(v.low||0):20.5+3.5*v.fold-46.6*(v.parryReturn||0)+6*(v.lowLine||0)-(v.travel!=null?4*v.run+55*v.carry:0))-p.art.arm;
const q=p.sword,D=p.dimensions;
q.axis=rotate(q.axis,_q3h*180/Math.PI);
const _q3i=d=>add(j.R_WRIST,mul(q.axis,d)),_q3j=D.hand+D.guardOffset;
j.R_HAND=q.origin=_q3i(D.hand);
q.guard=_q3i(_q3j);q.tip=_q3i(_q3j+D.blade);q.pommel=_q3i(_q3j-D.handle);
p.art.arm+=_q3h;
if(v.spread&&!v.feint&&!v.beat){
const lift=-2*v.depth;
arm(p,lift,lift,lift);p.art.arm+=rad(lift);
}
p.art.counter=true;return
}
arm(p,-18*v.deflect,-18*v.deflect,-59*v.deflect);
p.art.arm+=rad(-59*v.deflect);
}
function establishLine(p,r,blade,side=0){
arm(p,-35*(1-r),0,0);
const j=p.j,_q3k=j.R_WRIST;
const _q3l=unitLine(-.947+.30*side,.065+.09*side);
function unitLine(horizontal,down){
const z=-Math.sqrt(1-horizontal*horizontal-down*down);
return add(add(mul(cam.right,horizontal),mul(cam.up,-down)),mul(cam.toward,z));
}
const _q3m=d=>mul(R.unit(R.lerp(R.unit(d),_q3l,r)),R.len(d));
const fore=_q3m(sub(_q3k,j.R_ELBOW));
j.R_ELBOW=add(j.R_SHOULDER,_q3m(sub(j.R_ELBOW,j.R_SHOULDER)));
j.R_WRIST=add(j.R_ELBOW,fore);
const q=p.sword;
for(const id of ['origin','guard','pommel','tip'])q[id]=add(j.R_WRIST,rotate(sub(q[id],_q3k),blade));
q.axis=rotate(q.axis,blade);j.R_HAND=q.origin;
}
function shiftWeight(p,duck,recoil){
const j=p.j,d=p.dimensions,_q3n=[0,-.061*duck-.022*recoil,-.052*duck-.042*recoil];
for(const id of Object.keys(j))if(!/_(KNEE|ANKLE|HEEL|TOE)$/.test(id))j[id]=add(j[id],_q3n);
for(const id of ['origin','guard','tip','pommel'])p.sword[id]=add(p.sword[id],_q3n);
for(const s of ['L','R']){
j[s+'_KNEE']=D.bend(j[s+'_HIP'],j[s+'_ANKLE'],d.thigh,d.shin,D.turn(s==='R'?[0,0,-1]:[-.976,0,.218]));
}
const _q3o=-22*duck-12*recoil;
for(const k of ['L_ELBOW','L_WRIST','L_HAND'])j[k]=add(j.L_SHOULDER,rotate(sub(j[k],j.L_SHOULDER),_q3o));
Object.assign(p.art,{step:1,swing:rad(_q3o)});
}
function mouse(p,v){
const b=v.block,r=v.reach;let _q3p=v.reply?-21+45*b+7*r+46*v.out-(v.drop||0):v.line?-21-9.5*r+(v.knock||0):v.simultaneous?-21+5*r+5*v.drive:v.contest?-21+44*b+5*r-6*v.dip:v.remise?20+12*v.open:v.beat?-13+60*v.open-16*v.settle:v.feint?13+39*v.open-21*v.settle:v.thigh?14+10*v.open:v.forearm?-21-19*v.open:v.counter?-21+5*r:22*b-23*r-14*4*r*(1-r)-1*ease(v.lunge,.04,.205)*(1-b)*(1-r)*(1-ease(v.lunge,.68,.94));
const step=v.mouseTime!=null?R.sample('mouse','lunge',2*v.mouseTime):v.simultaneous?R.sample('mouse',v.lunge<.5?'lunge':'recover',v.lunge<.5?v.lunge*2:v.lunge*2-1):v.remise?R.sample('mouse','retreat',v.retreat):R.sample('mouse','lunge',v.counter?0:.72*r),j=p.pose.j;
const _q3q=sub(D.turn(step.j.PELVIS),j.PELVIS);
for(const id of Object.keys(j))j[id]=/^[RL]_(HIP|KNEE|ANKLE|HEEL|TOE)$/.test(id)?D.turn(step.j[id]):add(j[id],_q3q);
for(const id of ['guard','origin','tip','pommel'])p.pose.sword[id]=add(p.pose.sword[id],_q3q);
p.pose.pose=step.pose;p.pose.art.step=v.reply||v.simultaneous?v.drive:v.counter?0:r;
if(v.reply)arm(p.pose,22*b+30*r+19*v.out-(v.tuck||0),17*b-46*r+18*v.out,_q3p);else if(v.line)establishLine(p.pose,r,_q3p,v.side);else if(v.contest)arm(p.pose,22*b+30*r-22*v.release,17*b-46*r+23*v.release,_q3p);else if(v.remise){p.pose.art.t=v.retreat;arm(p.pose,23+15*v.open,19-7*v.open,_q3p)}else if(v.beat)arm(p.pose,44*v.open-6*v.settle,30*v.open-19*v.settle,_q3p);else if(v.feint)arm(p.pose,21+23*v.open-6*v.settle,17+16*v.open-22*v.settle,_q3p);else if(v.thigh)arm(p.pose,27*v.open,36*v.open,_q3p);else if(v.forearm)arm(p.pose,12*v.open,-44*v.open,_q3p);else if(v.counter)arm(p.pose,30*r,-46*r,_q3p);else arm(p.pose,20*b+59*r,17*b-22*r,_q3p);
if(v.spread&&r&&!v.beat&&!v.feint){
const q=p.pose.sword,d=p.pose.dimensions,k=_q2z.units/R.PROFILES.mouse.scale*.8;
const a=j.R_SHOULDER,old=sub(q.tip,a),_q3r=(v.spread+2)*r/k;
const x=dot(old,cam.right)-_q3r,y=dot(old,cam.up)+_q3r*.03563;
const ray=R.unit(add(mul(cam.right,x),mul(cam.up,y)));
const full=d.upperArm+d.forearm+d.hand+d.guardOffset+d.blade;
const _q3s=dot(q.axis,cam.toward),_q3t=Math.sqrt(1-_q3s*_q3s);
const _q3u=Math.asin(dot(ray,cam.up))+rad(6);
const _q3v=add(mul(cam.right,-Math.cos(_q3u)),mul(cam.up,Math.sin(_q3u)));
const _q3w=Math.min(full*.997,Math.hypot(x,y));
const _q3x=sub(mul(ray,_q3w),mul(_q3v,(d.hand+d.guardOffset+d.blade)*_q3t));
const _q3y=add(a,mul(R.unit(_q3x),Math.min(R.len(_q3x),.997*(d.upperArm+d.forearm))));
const pole=sub(j.R_ELBOW,a);
const _q3z=D.bend(a,_q3y,d.upperArm,d.forearm,pole);
const _q40=(old,next)=>R.unit(R.lerp(R.unit(old),R.unit(next),r));
const _q41=_q40(sub(j.R_ELBOW,a),sub(_q3z,a)),_q42=_q40(sub(j.R_WRIST,j.R_ELBOW),sub(_q3y,_q3z));
j.R_ELBOW=add(a,mul(_q41,d.upperArm));
j.R_WRIST=add(j.R_ELBOW,mul(_q42,d.forearm));
const flat=R.unit(R.lerp(R.unit(sub(q.axis,mul(cam.toward,_q3s))),_q3v,r));
const _q43=Math.atan2(-dot(q.axis,cam.up),dot(q.axis,cam.right));
q.axis=add(mul(flat,_q3t),mul(cam.toward,_q3s));
const _q44=Math.atan2(-dot(q.axis,cam.up),dot(q.axis,cam.right));
_q3p+=Math.atan2(Math.sin(_q44-_q43),Math.cos(_q44-_q43))*180/Math.PI;
const pos=n=>add(j.R_WRIST,mul(q.axis,n)),_q45=d.hand+d.guardOffset;
j.R_HAND=q.origin=pos(d.hand);q.guard=pos(_q45);q.tip=pos(_q45+d.blade);q.pommel=pos(_q45-d.handle);
}
if(v.approach){
const m=v.approach,d=p.pose.dimensions,k=1.27;
const _q46=[0,0,k*m.pelvisZ];
for(const id of Object.keys(j)){
const side=id[0];
const _q47=/_(HEEL|TOE|ANKLE)$/.test(id)?[0,m["lift"+side],k*m["travel"+side]]:_q46;
j[id]=add(j[id],_q47);
}
for(const side of ["R","L"])j[side+"_KNEE"]=D.bend(j[side+"_HIP"],j[side+"_ANKLE"],d.thigh,d.shin,D.turn(side==="R"?[0,0,-1]:[-.976,0,.218]));
for(const id of ["origin","tip","guard","pommel"])p.pose.sword[id]=add(p.pose.sword[id],_q46);
}
if(v.duck||v.recoil)shiftWeight(p.pose,v.duck||0,v.recoil||0);
const _q48=x=>cam.project(x).slice(0,2).map(a=>a*_q2z.units/R.PROFILES.mouse.scale);
for(const id of Object.keys(j))p.j[id]=_q48(p.pose.j[id]);
for(const id of Object.keys(p.sword))p.sword[id]=_q48(p.pose.sword[id]);
Object.assign(p.pose.art,{blade:rad(_q3p),moving:v.reply||v.remise||v.beat||v.feint?1:v.open||b+r,head:rad(2*r-b+5*(v.duck||0)-9*(v.recoil||0)),tail:rad(3*b-4*r-13*(v.duck||0)+10*(v.recoil||0))});
return p;
}
function mark(c,scene,t,a,b){
if(scene.mode!=='both')return;
const [left,right]=scene.figures;
const pos=(f,p)=>add([f.x,f.y],mul(p,f.zoom)).slice(0,2);
const u=pos(left,a.sword.guard),v=pos(right,b.sword.guard);
const x=sub(pos(left,a.sword.tip),u),y=sub(pos(right,b.sword.tip),v);
const det=(i,j)=>i[0]*j[1]-i[1]*j[0],d=det(x,y);
const k=det(sub(v,u),y)/d,h=det(sub(v,u),x)/d;
if(scene.tempo)return;
if(scene.indirect)t*=270/240;
if((scene.miss&&t>.375)||(scene.contretemps&&t<.375))return;
if(scene.reply){const f=t*240,_q49=f-(f<90?67:118);if(Math.abs(_q49)>5)return;t=.22+_q49*.013}
if(scene.linebeat){if(t<59/180||t>63/180||!(h>1/3&&h<1&&k>0&&k<1))return;t=.19+(180*t-59)*.007}
const beat=scene.beat||scene.linebeat, _q4a=!scene.contest&&!beat&&t>=.57&&t<=.67;
if(beat&&!(t>=.188&&t<=.222&&h>1/3&&h<1))return;
if(!_q4a&&!(t>=.154&&t<=.295&&k>0&&k<1&&h>0&&h<1))return;
const pt=_q4a?pos(right,b.sword.tip):add(u,mul(x,k));
c.save();c.translate(pt[0],pt[1]);c.lineCap='round';
c.globalAlpha=beat?ease(t,.188,.196)*(1-ease(t,.21,.222)):_q4a?ease(t,.57,.59)*(1-ease(t,.65,.67)):ease(t,.154,.178)*(1-ease(t,.243,.295));
for(const [color,w] of [['#fffdf6',6],[_q4a?'#b84227':'#a56116',3]]){
c.strokeStyle=color;c.lineWidth=w;c.beginPath();
if(_q4a)c.arc(0,0,15,0,Math.PI*2);
else for(let i=0;i<6;i++){const a=i*Math.PI/3+.64;c.moveTo(11*Math.cos(a),11*Math.sin(a));c.lineTo(21*Math.cos(a),21*Math.sin(a))}
c.stroke();
}
c.restore();
}
return {track: _q30,locate,layout,phase,cat,mouse,mark};
})();
if(typeof module==='object'&&module.exports)module.exports=Riposte;
const Counter=(()=>{
const node=typeof module==='object'&&module.exports;
const P=node?require('./riposte'):Riposte,R=node?require('./rig-short'):ShortRig;
const _q4b={name:'カウンターアタック',fr:'Contre-attaque',duration:3.6,labels:['構え','攻撃','反撃','着突','戻り','復帰'],landmarks:[0,.13,.29,.44,.73,1]};
const _q4c=node?require('./lessons/counter.json'):COUNTER_COPY;
function locate(t){
const _q4d=[.04,.192,(62/156),.545,.935].filter(x=>t>=x).length;
return {t,back:false,index: _q4d,short:_q4b.labels[_q4d],hint:_q4c[_q4d]};
}
function layout(mode,spread=0){
const _q4e=P.layout(mode);_q4e.counter=true;
if(mode==='both'){
const [a,b]=_q4e.figures;
const _q4f=(b.y-a.y)/(b.x-a.x);
a.x=403-spread*.5;b.x=a.x+635+spread;b.y=a.y+(635+spread)*_q4f;
}
return _q4e;
}
const ease=(x,a,b)=>{const z=R.clamp((x-a)/(b-a));return z*z*(3-2*z)};
function phase(t,spread=0){
const _q4g=t<.42?t*.9:t<.555?.378+(t-.42)*(.176/.135):.554+(t-.555)*(.446/.445);
const _q4h=ease(t,.192,spread?.39:.422)*(1-ease(t,spread?.56:.538,.728));
return {spread,guardPull:spread?35*(1-ease(t,.035,.17)+ease(t,.83,.98)):0,lunge: _q4g,reach: _q4h,block:0,deflect:0,counter:true,depth:ease(t,.06,.414)*(1-ease(t,.57,.94)),tip:-4*(ease(t,.055,.18)-ease(t,.225,.393)+ease(t,.56,.735)-ease(t,.76,.94))};
}
return {track: _q4b,phase:t=>phase(t,30),locate,layout:mode=>layout(mode,30),basePhase:phase,baseLayout:layout};
})();
if(typeof module==='object'&&module.exports)module.exports=Counter;
const Forearm=(()=>{
const C=typeof module==='object'&&module.exports?require('./counter'):Counter;
const _q4i={...C.track,name:'前腕への突き',fr:'Touche à l’avant-bras',labels:['構え','攻撃','伸展','着突','戻り','復帰']};
const _q4j=['ネズミの剣を持つ右腕に注目しましょう。','猫が剣先を前に出し、ネズミの手元を狙います。','猫の剣先が、ネズミの鍔の上を通ります。','剣先が触れたのは、ネズミの手首と肘の間です。','猫が右足を引きながら剣を戻します。','二匹が構えに戻りました。'];
function locate(t){const p=C.locate(t);if(t>=.38&&t<=.56)p.index=3;return {...p,short:_q4i.labels[p.index],hint:_q4j[p.index]}}
function layout(mode){
const s=C.baseLayout(mode);s.forearm=true;
if(mode==='both'){
const [a,b]=s.figures,_q4k=688;
b.y=a.y+(b.y-a.y)*_q4k/(b.x-a.x);
a.x-=26;b.x=a.x+_q4k;
}
return s;
}
function phase(t){
const v=C.basePhase(t);
return {...v,forearm:true,reach:0,open:.55+.45*v.depth,tip:v.tip-2.35*v.depth};
}
return {track: _q4i,layout,phase,locate};
})();
if(typeof module==='object'&&module.exports)module.exports=Forearm;
const Thigh=(()=>{
const C=typeof module==='object'&&module.exports?require('./counter'):Counter;
const _q4l={...C.track,name:'太ももへの突き',fr:'Touche à la cuisse',labels:['構え','狙い','踏込','着突','戻り','復帰']};
const _q4m=['ネズミの前脚は、剣を持つ手と同じ側の右脚です。','猫が剣先を下げ、ネズミの剣の下を狙います。','猫が右足を踏み出し、腰を落として腕を伸ばします。','剣先が触れたのは、ネズミの右膝より上です。','猫が右足を引き、剣先を戻します。','二匹が構えに戻りました。'];
function locate(t){const p=C.locate(t);if(t>=.39&&t<=.56)p.index=3;return {...p,short:_q4l.labels[p.index],hint:_q4m[p.index]}}
function layout(mode){
const s=C.baseLayout(mode);s.thigh=true;
if(mode==='both'){
const [a,b]=s.figures,_q4n=644;
b.y=a.y+(b.y-a.y)*_q4n/(b.x-a.x);b.x=a.x+_q4n;
}
return s;
}
function phase(t){
const v=C.basePhase(t);
return {...v,thigh:true,reach:0,open:.94+.06*v.depth,low:6.9+4.4*(1-v.depth),tip:v.tip+2*(1-v.depth)};
}
return {track: _q4l,layout,phase,locate};
})();
if(typeof module==='object'&&module.exports)module.exports=Thigh;
const Feint=(()=>{
const C=typeof module==='object'&&module.exports?require('./counter'):Counter;
const _q4o={name:'フェイントからの攻撃',fr:'Feinte et dégagement',duration:5.2,
labels:['構え','誘い','受け','着突','戻り','復帰'],landmarks:[0,.20,.37,.635,.815,1]};
const _q4p=['猫の剣先とネズミの鍔の位置を見比べましょう。','フェイント。猫はまだ踏み込まず、腕を伸ばしてネズミの胸を狙います。','ネズミが鍔を上げて受けに出ます。猫はその下に剣先を通して、受けをかわします。','猫が右足で踏み込み、ネズミの胴を突きました。','猫は右足を引き、剣を構え直します。','二匹が元の構えに戻りました。'];
function locate(t){const _q4q=[.055,.27,(85/156),.755,.957].filter(x=>t>=x).length;return {t,index: _q4q,back:false,short:_q4o.labels[_q4q],hint:_q4p[_q4q]}}
const ease=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
function phase(t){
const ramp=(a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const show=ramp(.045,.22,.795,.94),duck=ramp(.23,.39,.39,.59);
const _q4r=.104*ease(t,.025,.265)+.285*ease(t,.30,.632)+.611*ease(t,.615,.974);
const _q4s=.19*show+.81*ramp(.335,.61,.735,.913);
const v=C.basePhase(0,65);
return {...v,guardPull:35*(1-ease(t,.035,.155)+ease(t,.85,.98)),feint:true,lunge: _q4r,depth: _q4s,invite:.22*show,open:ramp(.207,.359,.752,.935),settle:ramp(.39,.535,.752,.935),
low:14*(1-show)+5*show*(1-_q4s)+2*duck,tip:3*(1-_q4s)+5*duck+4*ramp(.742,.8,.822,.916)};
}
function layout(mode){const s=C.baseLayout(mode,65);s.feint=true;return s}
return {track: _q4o,layout,locate,phase};
})();
if(typeof module==='object'&&module.exports)module.exports=Feint;
const Beat=(()=>{
const F=typeof module==='object'&&module.exports?require('./feint'):Feint;
const _q4t={name:'バットマン・アタック',fr:'Attaque par battement',duration:5.2,
labels:['構え','叩く','伸展','着突','戻り','復帰'],landmarks:[0,.20,.38,.635,.815,1]};
const _q4u=['猫の剣先と、ネズミの剣の先端寄りの部分を見てみましょう。','猫がネズミの剣を下から短く叩きます。この瞬間はまだ得点になりません。','ネズミの剣先が上に外れた隙に、猫が胴に向けて腕を伸ばします。','猫が右足を踏み込んで、剣先でネズミの胴を突きます。','猫が剣を引き、右足を戻します。','二匹が元の間合いに戻りました。'];
function locate(t){const _q4v=[.145,.245,(85/156),.755,.957].filter(x=>t>=x).length;return {t,index: _q4v,back:false,short:_q4t.labels[_q4v],hint:_q4u[_q4v]}}
const ease=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
function phase(t){
const v=F.phase(t),_q4w=(a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const lift=_q4w(.152,.259,.259,.345),_q4x=_q4w(.196,.294,.76,.94),_q4y=_q4w(.323,.477,.76,.94);
return {...v,lunge:v.lunge*ease(t,.268,.39),invite:v.invite*ease(t,.268,.39),feint:false,beat:true,open:_q4x,settle: _q4y,
low:14*(1-v.depth)-10*lift-6*_q4w(.275,.368,.44,.56),tip:4*(1-v.depth)-5*lift+3*_q4w(.735,.8,.82,.915)};
}
function layout(mode){const s=F.layout(mode);s.feint=false;s.beat=true;return s}
return {track: _q4t,layout,locate,phase};
})();
if(typeof module==='object'&&module.exports)module.exports=Beat;
const Remise=(()=>{
const C=typeof module==='object'&&module.exports?require('./counter'):Counter;
const _q4z={name:'レミーズ',fr:'Remise',duration:4.8,
labels:['構え','後退','空振り','着突','戻り','復帰'],landmarks:[0,.245,.40,.575,.79,1]};
const _q50=['猫の右肘と、ネズミの後ろ足に注目しましょう。','猫が踏み込み、ネズミは後ろ足から一歩下がります。','最初の突きは胴に届きません。猫の右腕は伸びたままです。','猫は腕を引かず、すぐに同じ胴を突き直します。','猫が右足を引いて構えに戻ります。','ネズミは一歩下がった位置で構えています。'];
function locate(t){const _q51=[.085,.36,.5069,.675,.958].filter(x=>t>=x).length;return {t,index: _q51,back:false,short:_q4z.labels[_q51],hint:_q50[_q51]}}
const ease=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
function phase(t){
const _q52=t<.40?t*1.05:t<.645?.42+(t-.40)*.135/.245:.555+(t-.645)*.445/.355;
const v=C.basePhase(_q52),_q53=ease(t,.404,.548)*(1-ease(t,.655,.828));
return {...v,lunge:t<.4?v.lunge*(.38/.378):.38+(v.lunge-.378)*(.62/.622),remise:true,retreat:Math.max(0,Math.min(1,(t-.085)/.365)),reach:0,second: _q53,
open:ease(t,.10,.36)*(1-ease(t,.71,.94)),
low:12*(1-v.depth)+5*ease(t,.682,.75)*(1-ease(t,.79,.875))-3.4*_q53,tip:v.tip+2*(1-v.depth)};
}
function layout(mode){const s=C.baseLayout(mode);s.remise=true;return s}
return {track: _q4z,layout,locate,phase};
})();
if(typeof module==='object'&&module.exports)module.exports=Remise;
const Contest=(()=>{
const C=typeof module==='object'&&module.exports?require('./counter'):Counter;
const _q54={name:'レミーズとリポスト',fr:'Remise et riposte',duration:5.2,
labels:['構え','攻撃','受け','両灯','戻り','復帰'],landmarks:[0,.14,.235,.595,.8,1]};
const _q55=['猫の最初の攻撃を、ネズミが剣で受けられるかに注目しましょう。','猫が右腕を伸ばし、ネズミの胴を狙います。','ネズミが剣で受け、猫の剣先を上に外しました。まだどちらにも得点はありません。','猫は腕を引かずに突き直し、ネズミは受けてすぐに突き返しました。どちらの剣先も胴に届いています。','二匹が剣を引き、猫が踏み込んだ右足を戻します。','二匹が元の間合いで構えます。'];
function locate(t){
const _q56=[.045,.19,(84/156),.675,.95].filter(x=>t>=x).length;
const hint=t>=.335&&t<(84/156)?'ネズミは受けた直後にリポスト。猫も腕を引かずにレミーズを出します。':_q55[_q56];
return {t,index: _q56,back:false,short:_q54.labels[_q56],hint};
}
const ease=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
function phase(t){
const _q57=(a,b,c,d)=>ease(t,a,b)*(1-ease(t,c,d));
const v=C.phase(t<.38?t*.45:t<.55?.171+(t-.38)*(.249/.17):t<.65?.42+(t-.55)*1.35:.555+(t-.65)*.445/.35);
const _q58=_q57(.15,.29,.30,.397),_q59=_q57(.182,.288,.29,.39);
return {...v,guardPull:35*(1-ease(t,.035,.17)+ease(t,.84,.98)),contest:true,release:_q57(.25,.346,.376,.47),clear:_q57(.21,.32,.373,.46),dip:_q57(.777,.828,.88,.967),block: _q58,deflect: _q59,reach:_q57(.307,.515,.71,.925),
low:5*(1-v.depth)-11*_q59+6*_q57(.34,.404,.449,.503)+3.9*_q57(.682,.735,.78,.812),tip:v.tip-9*_q59+7*_q57(.30,.375,.40,.45)+21*_q57(.725,.798,.919,.993)};
}
function layout(mode){const s=C.layout(mode);s.contest=true;return s}
return {track: _q54,layout,locate,phase};
})();
if(typeof module==='object'&&module.exports)module.exports=Contest;
const Simultaneous=(()=>{
const node=typeof module==='object'&&module.exports;
const C=node?require('./counter'):Counter,R=node?require('./rig-short'):ShortRig;
const _q5a={name:'同時攻撃',fr:'Attaques simultanées',duration:4,
labels:['構え','開始','踏込','両灯','戻り','復帰'],landmarks:[0,.155,.34,.55,.8,1]};
const _q5b=['二匹の右手を見比べましょう。','二匹が同時に右腕を伸ばし始めます。右足はまだ床にあります。','二匹とも相手の胴に剣先を向けたまま、右足で踏み込みます。','両方の剣先が胴に届きました。「開始」に戻ると、どちらが先に攻撃を始めたかを確認できます。','二匹とも右足で床を押し、間合いを広げます。','最初の間合いに戻り、右手で剣を構えます。'];
function locate(t){
const _q5c=[.119,.19,53/120,79/120,.973].filter(x=>t>=x).length;
return {t,index: _q5c,back:false,short:_q5a.labels[_q5c],hint:_q5b[_q5c]};
}
function phase(t){
const _q5d=Math.max(0,Math.min(.5,Math.min(t,131/120-t)-.084));
const m=R.sample('mouse',_q5d<.5?'lunge':'recover',_q5d<.5?_q5d*2:_q5d*2-1).pose;
const _q5e=m.extend,_q5f=m.pelvisZ/(.365*R.LEG);
return {simultaneous:true,lunge: _q5d,reach: _q5e,drive: _q5f,counter:true,depth:_q5f,block:0,deflect:0,tip:4*_q5f+19*_q5e*(1-_q5f)**1.5+ 5*Math.sin(Math.PI*_q5f)**2,low:0};
}
function layout(mode){
const s=C.baseLayout(mode);s.simultaneous=true;
if(mode==='both'){const b=s.figures[1];b.x+=81;b.y+=3.17}
return s;
}
return {track: _q5a,layout,locate,phase};
})();
if(typeof module==='object'&&module.exports)module.exports=Simultaneous;
const Preparation=(()=>{
const node=typeof module==='object'&&module.exports;
const S=node?require('./simultaneous'):Simultaneous,R=node?require('./rig-short'):ShortRig,D=node?require('./duel'):Duel;
const _q5g={name:'準備動作への攻撃',fr:'Attaque sur la préparation',duration:6,
labels:['構え','準備','先攻','後発','両灯','復帰'],landmarks:[0,26,63,79,108,180].map(n=>n/180)};
const _q5h=['先に足を動かすのはどちらでしょう。','猫が右足から前進します。右肘は曲がり、剣先はネズミの胴から外れています。','ネズミが右腕を伸ばしながら右足で踏み込みます。猫の右肘はまだ曲がっています。','猫も遅れて突きます。ネズミは攻撃を止めずに踏み込みます。','両者の突きが胴に届きました。「先攻」に戻り、二匹の右肘と剣先を比べましょう。','二匹は構えに戻り、猫が一歩下がって間合いを戻します。'];
function locate(t){
const _q5i=[10,44,67,98,120].filter(n=>t>=n/180).length;
return {t,index: _q5i,back:false,short:_q5g.labels[_q5i],hint:_q5h[_q5i]};
}
const _q5j=R.clamp;
function phase(t){
const f=t*180,_q5k=Math.min(f,218-f);
const cat=_q5j((_q5k-63)/100);
const _q5l=f<44?.10*_q5j((f-31)/13):f<101?.10+.28*(f-44)/57:cat;
const arm=f<101?.035+.19*_q5j((f-43)/26):cat;
const a=S.phase(.084+cat),b=S.phase(.084+_q5l);
const step=R.sample('cat','advance',_q5j((Math.min(f,(180-f)*1.52)-4)/62)).pose;
const prep=Math.sin(Math.PI*_q5j((f-6)/77));
const pass=Math.sin(Math.PI*_q5j((f-68)/21))**2;
return {...a,step,mouseTime:_q5l,reach:S.phase(.084+arm).reach,drive:b.drive,clear:1.45*pass,tip:a.tip-12*prep+4*pass,low:-3*prep};
}
function advance(p,m){
const j=p.j,d=p.dimensions,L=.24*R.LEG,k=m.strideScale??.78;
const _q5m=[0,0,k*(L-m.pelvisZ)];
for(const id of Object.keys(j)){
if(/^[RL]_(ANKLE|HEEL|TOE)/.test(id)){
const side=id[0];
j[id]=R.add(j[id],[0,m['lift'+side],k*(L-m['travel'+side])]);
}else j[id]=R.add(j[id],_q5m);
}
for(const side of ['R','L']){
p.pose['travel'+side]+=k*(m['travel'+side]-L);
p.pose['lift'+side]+=m['lift'+side];
j[side+'_KNEE']=D.bend(j[side+'_HIP'],j[side+'_ANKLE'],d.thigh,d.shin,side==='R'?[0,0,-1]:[-.976,0,.218]);
}
for(const id of ['origin','guard','tip','pommel'])p.sword[id]=R.add(p.sword[id],_q5m);
}
function layout(mode){const s=S.layout(mode);s.preparation=true;return s}
return {track: _q5g,phase,locate,layout,advance};
})();
if(typeof module==='object'&&module.exports)module.exports=Preparation;
const PointLine=(()=>{
const R=typeof module==="object"&&module.exports?require("./rig-short"):ShortRig;
const node=typeof module==='object'&&module.exports;
const C=node?require('./counter'):Counter,S=node?require('./simultaneous'):Simultaneous;
const _q5n={name:'ポワント・アン・リニュ',fr:'Pointe en ligne',duration:7.2,
labels:['構え','伸ばす','成立','攻撃','両灯','復帰'],landmarks:[0,24,52,90,116,180].map(n=>n/180)};
const _q5o=['猫が動き出す前に、ネズミの右肘と剣先を見ましょう。','ネズミが足を動かさずに右腕を伸ばします。','右腕がまっすぐ伸び、剣先が猫の胴を狙っています。猫はまだ構えたままです。','猫が一歩前進し、ネズミの剣を払いのけずに踏み込みます。ネズミは右腕を伸ばしたままです。','猫の胴がネズミの剣先に届き、猫の剣先もネズミの胴に届きました。','猫が間合いを戻してから、ネズミが腕を曲げて構えます。'];
function locate(t){
const _q5p=[9,40,72,105,128].filter(n=>t>=n/180).length;
return {t,index: _q5p,back:false,short:_q5n.labels[_q5p],hint:_q5o[_q5p]};
}
function phase(t){
const f=t*180,x=Math.max(0,Math.min(f-68,164-f)/106);
const a=S.phase(.084+x),u=Math.max(0,Math.min(1,(f-9)/31,(177-f)/23));
const _q5q=u*u*(3-2*u);
const step=R.sample("cat","advance",R.clamp(Math.min((f-50)/30,(179-f)/34))).pose;
step.strideScale=1.35;
return {...a,step,clear:-.523*a.drive,simultaneous:false,line:true,reach: _q5q,tip:a.tip-5.5*a.drive+24*(1-Math.min(1,x/.22)**2)**2};
}
function layout(mode){const s=C.baseLayout(mode);s.line=true;if(mode==="both"){s.w=1550;s.figures[0].x+=78;s.figures[1].x+=102}else if(mode==="cat"){s.w+=96;s.figures[0].x+=96}return s}
return {track: _q5n,phase,locate,layout};
})();
if(typeof module==='object'&&module.exports)module.exports=PointLine;
const LineBeat=(()=>{
const L=typeof module==='object'&&module.exports?require('./line'):PointLine;
const _q5r={name:'リニュに対するバットマン',fr:'Battement sur la pointe en ligne',duration:7.2,
labels:['構え','成立','叩く','外す','両灯','復帰'],landmarks:[0,46,61,75,116,180].map(n=>n/180)};
const _q5s=['ネズミの剣先が猫の胴を狙うまでを見ましょう。','ネズミの右腕が伸び、リニュが成立しています。','猫が前進しながらネズミの剣を下から叩きます。二本の剣が触れた瞬間は、まだランプは点きません。','ネズミの剣先が胴から外れました。猫はそのまま腕を伸ばして踏み込みます。','ネズミも剣先を戻し、両者の突きが胴に届きました。','猫が右足を引き、二匹が元の構えに戻ります。'];
function locate(t){
const _q5t=[40,58,66,105,128].filter(n=>t>=n/180).length;
return {t,index: _q5t,back:false,short:_q5r.labels[_q5t],hint:_q5s[_q5t]};
}
const ease=(f,a,b)=>{const u=Math.min(1,Math.max(0,(f-a)/(b-a)));return u*u*(3-2*u)};
function phase(t){
const a=L.phase(t),f=t*180;
const beat=ease(f,54,69)*(1-ease(f,69,84));
const off=ease(f,61,72)*(1-ease(f,76,91));
const bend=ease(f,62,76)*(1-ease(f,87,103));
return {...a,reach:a.reach-.76*bend,knock:39*off,recoil:off,drawBack:ease(f,47,59)*(1-ease(f,66,80)),low:-6*beat,tip:a.tip-19*beat};
}
function layout(mode){const s=L.layout(mode);s.linebeat=true;return s}
return {track: _q5r,phase,locate,layout};
})();
if(typeof module==='object'&&module.exports)module.exports=LineBeat;
const Derobement=(()=>{
const node=typeof module==='object'&&module.exports;
const B=node?require('./linebeat'):LineBeat,L=node?require('./line'):PointLine;
const _q5u={name:'デロブマン',fr:'Dérobement',duration:7.2,
labels:['構え','成立','かわす','空振り','両灯','復帰'],landmarks:[0,46,61,71,116,180].map(n=>n/180)};
const _q5v=['猫が剣を叩きにいくとき、ネズミの剣先に注目しましょう。','ネズミは右腕を伸ばして猫の胴を狙い、リニュを作ります。','猫の剣が届く前に、ネズミが膝を曲げ、右肘を伸ばしたまま剣先を下にくぐらせます。','猫の剣は空を切りました。ネズミは剣先を猫の胴へ戻します。','猫が踏み込み、両方の剣先が相手の胴に届きました。','猫が右足を引き、二匹が最初の構えに戻ります。'];
function locate(t){
const _q5w=[40,53,66,105,128].filter(n=>t>=n/180).length;
return {t,index: _q5w,back:false,short:_q5u.labels[_q5w],hint:_q5v[_q5w]};
}
const ease=(f,a,b)=>{const u=Math.min(1,Math.max(0,(f-a)/(b-a)));return u*u*(3-2*u)};
function phase(t){
const f=t*180,a=B.phase(t);
const dip=ease(f,48,61)*(1-ease(f,66,82));
const side=ease(f,48,63)*(1-ease(f,77,94));
return {...a,reach:L.phase(t).reach,knock:-26*dip,side,recoil:0,duck:dip};
}
function layout(mode){const s=L.layout(mode);s.derobement=true;return s}
return {track: _q5u,phase,locate,layout};
})();
if(typeof module==='object'&&module.exports)module.exports=Derobement;
const CounterRiposte=(()=>{
const node=typeof module==='object'&&module.exports;
const L=node?require('./line'):PointLine,R=node?require('./rig-short'):ShortRig;
const _q5x=[0,40,67,94,118,172,240];
const _q5y={name:'コントル・リポスト',fr:'Contre-riposte',duration:8,
labels:['構え','攻撃','受け①','反撃','受け②','着突','復帰'],landmarks:_q5x.map(n=>n/240)};
const _q5z=['二匹の剣が触れるたびに、どちらが受けたかを見てみましょう。','猫が前進し、右腕を伸ばしてネズミの胴を狙います。','ネズミが猫の剣を受けて、剣先を上に外します。これがパラードです。','ネズミがすぐに突き返します。これがリポストです。','今度は猫がネズミの突き返しを受けます。まだどちらの突きも胴には届いていません。','猫が受けた直後に突き返し、ネズミの胴に当てました。これがコントル・リポストです。','猫が右足を引き、二匹が元の間合いに戻ります。'];
function locate(t){
const _q60=[13,59,82,110,159,184].filter(n=>t>=n/240).length;
const hint=t>=131/240&&t<159/240?'猫がネズミの剣先を外し、すぐに胴を狙って突き返します。':_q5z[_q60];
return {t,index: _q60,back:false,short:_q5y.labels[_q60],hint};
}
const ease=(f,a,b)=>{const u=R.clamp((f-a)/(b-a));return u*u*(3-2*u)};
function phase(t){
const f=240*t,_q61=(a,b,c,d)=>ease(f,a,b)*(1-ease(f,c,d));
const _q62=.38*R.clamp(Math.min((f-38)/34,(98-f)/27));
const last=Math.max(0,Math.min((f-131)*1.32,220-f)/106);
const a=L.phase((68+106*Math.max(_q62,last))/180);
const step=R.sample('cat','advance',R.clamp(Math.min((f-6)/37,(239-f)/33))).pose;
step.strideScale=1.35;
const _q63=_q61(44,69,78,102),_q64=_q61(42,65,84,101);
const _q65=_q61(82,107,115,141),_q66=_q61(100,120,123,142),out=_q61(104,124,195,222);
const _q67=.38*R.clamp(Math.min((f-75)/49,(157-f)/35));
const _q68=R.sample('mouse','lunge',2*_q67).pose.pelvisZ/(.365*R.LEG);
return {...a,line:false,reply:true,step,mouseTime: _q67,drive: _q68,reach: _q65,block: _q63,out,
clear:a.clear+.14*_q61(62,79,94,105)+.25*_q61(118,132,137,151),drawBack:.8*_q61(68,83,106,119)+.78*_q61(121,134,136,147),low:-9*_q64-7*_q66,tip:a.tip-16*_q61(35,55,64,82)-27*_q64-48*_q66};
}
function layout(mode){const s=L.layout(mode);s.line=false;s.reply=true;return s}
return {track: _q5y,phase,locate,layout};
})();
if(typeof module==='object'&&module.exports)module.exports=CounterRiposte;
const MissRemise=(()=>{
const node=typeof module==='object'&&module.exports;
const C=node?require('./reply'):CounterRiposte,R=node?require('./rig-short'):ShortRig;
const _q69={name:'リポストの空振りとレミーズ',fr:'Riposte manquée et remise',duration:8,
labels:['構え','攻撃','受け','空振り','着突','戻り','復帰'],landmarks:[0,40,67,105,165,199,240].map(f=>f/240)};
const _q6a=['猫が最初に突いたあと、右肘を引くかどうかに注目しましょう。','猫が一歩近づき、右足で踏み込みます。','ネズミが猫の剣を上に外します。','ネズミは猫の剣の下から突き返しますが、剣先は猫の胴に届きません。','猫は右腕を引かずに、剣先をネズミの胴に戻して突き直します。','猫が右足を引き、ネズミも構えに戻ります。','二匹が最初の間合いに戻りました。'];
function locate(t){const _q6b=[13,59,85,154,184,234].filter(f=>t>=f/240).length;return {t,index: _q6b,short:_q69.labels[_q6b],hint:t>=121/240&&t<154/240?"猫は右腕を引かずに剣先を胴へ戻します。":_q6a[_q6b],back:false}}
function phase(t){
const f=t*240,u=(a,b)=>{const x=R.clamp((f-a)/(b-a));return x*x*(3-2*x)};
const v=C.phase(Math.min(f,71)/240);
if(f<=71)return v;
const end=C.phase(Math.max(180,f+.5*u(179,183))/240);
if(f>=180)end.fold=u(180,213);
const _q6c=1-u(78,100),_q6d=u(79,104)*(1-u(196,220)),out=-1.25*u(111,139)*(1-u(196,220));
const _q6e=.10*R.clamp(Math.min((f-70)/37,(144-f)/33));
const _q6f=R.sample('mouse','lunge',2*_q6e).pose.pelvisZ/(.365*R.LEG);
const lift=1-u(106,145),_q6g=u(71,89)*(1-u(131,157));
return {...end,sway:-28*_q6g,mouseTime: _q6e,drive: _q6f,block: _q6c,reach: _q6d,out,tuck:-32*out,drop:3*u(78,99)*(1-u(111,141))+38*out,
low:v.low*lift+2*_q6g,clear:(.35+.48*(1-u(94,116)))*_q6g+end.clear+(v.clear-end.clear)*lift,drawBack:v.drawBack*lift,tip:end.tip+(v.tip-end.tip)*lift+2*_q6g};
}
function layout(mode){return {...C.layout(mode),miss:true}}
return {track: _q69,phase,layout,locate};
})();
if(typeof module==='object'&&module.exports)module.exports=MissRemise;
const Reprise=(()=>{
const node=typeof module==='object'&&module.exports;
const M=node?require('./miss'):MissRemise;
const _q6h={name:'ルプリーズ（再攻撃）',fr:'Reprise de l’attaque',duration:8,
labels:['構え','攻撃','受け','構え直し','再攻撃','着突','復帰'],landmarks:[0,40,67,113,140,168,240].map(f=>f/240)};
const _q6i=['猫の右足が何度踏み込むか、見てみましょう。','猫が一歩近づき、右足で踏み込みます。','ネズミは剣を上に払って受け、すぐには突き返しません。','猫が右足を引き、右肘を曲げて構えに戻ります。後ろ足はその場に残ります。','構えに戻った猫がすぐに腕を伸ばし、もう一度右足で踏み込みます。','二度目の突きがネズミの胴に届きました。','猫が右足を引いてから一歩下がり、最初の間合いに戻ります。'];
function locate(t){const _q6j=[13,59,81,115,156,184].filter(f=>t>=f/240).length;return {t,index: _q6j,short:_q6h.labels[_q6j],hint:_q6i[_q6j],back:false}}
function phase(t){
const f=t*240;
if(f<=71)return M.phase(t);
const ease=(a,b)=>{const x=Math.min(1,Math.max(0,(f-a)/(b-a)));return x*x*(3-2*x)};
const _q6k=f<113?180+(f-71)*40/42:f<160?220-(f-113)*40/47:Math.max(180,f);
const v=M.phase(_q6k/240);
if(f<180)v.step=M.phase(71/240).step;
v.block=1-ease(82,116);
v.out=ease(82,116)*(1-ease(198,226))-.47*ease(78,108)*(1-ease(121,151))+.12*ease(154,186)*(1-ease(190,219));
v.mouseTime=v.drive=v.reach=v.drop=v.tuck=0;
v.parryReturn=1-ease(76,109);
return v;
}
function layout(mode){return {...M.layout(mode),reprise:true}}
return {track: _q6h,phase,layout,locate};
})();
if(typeof module==='object'&&module.exports)module.exports=Reprise;
const Redoublement=(()=>{
const node=typeof module==='object'&&module.exports;
const P=node?require('./reprise'):Reprise,M=node?require('./miss'):MissRemise;
const _q6l={name:'ルドゥブルマン',fr:'Redoublement',duration:8,
labels:['構え','攻撃','受け','引く','下段','着突','復帰'],landmarks:[0,40,67,102,133,168,240].map(f=>f/240)};
const _q6m=['最初の攻撃を受けられた後の、猫の右肘と右足を見ましょう。','猫が前進して踏み込みます。','ネズミが猫の剣を上へ外し、突き返さずに様子を見ています。','猫は右足を前に残し、右肘を曲げて手を引きます。','猫が剣先をネズミの剣の下へ移し、胴の低い位置を狙って腕を伸ばします。','猫の二度目の突きがネズミの胴に届きました。','猫が右足を引き、二匹が最初の間合いに戻ります。'];
function locate(t){const _q6n=[13,59,81,117,149,188].filter(f=>t>=f/240).length;return {t,index: _q6n,short:_q6l.labels[_q6n],hint:_q6m[_q6n],back:false}}
function phase(t){
const f=t*240,v=P.phase(t);
if(f<=71)return v;
const ease=(a,b)=>{const x=Math.min(1,Math.max(0,(f-a)/(b-a)));return x*x*(3-2*x)};
const bend=ease(71,101)*(1-ease(118,158)),low=.39*ease(102,133)*(1-ease(183,211));
if(f<180){
const base=M.phase(180/240);
Object.assign(v,{lunge:base.lunge,depth:base.depth,step:base.step,fold:0});
}
v.sway=-30*bend+6*ease(127,158)*(1-ease(180,202));
v.rebend=bend;
v.parryReturn=1-ease(84,121);
v.lowLine=low;
return v;
}
function layout(mode){return {...P.layout(mode),redouble:true}}
return {track: _q6l,phase,layout,locate};
})();
if(typeof module==='object'&&module.exports)module.exports=Redoublement;
const ContreTemps=(()=>{
const node=typeof module==='object'&&module.exports;
const C=node?require('./reply'):CounterRiposte,M=node?require('./miss'):MissRemise,R=node?require('./rig-short'):ShortRig;
const _q6o={name:'コントル・タン',fr:'Contre-temps',duration:8,
labels:['構え','誘い','反撃','受け','突き返し','着突','復帰'],landmarks:[0,48,98,118,144,172,240].map(f=>f/240)};
const _q6p=['先に前進するのは猫です。最初に相手の剣を受けるのはどちらでしょう？','猫が右腕を伸ばしながら一歩前へ出て、ネズミの反撃を誘います。','ネズミは猫の剣を受けず、先に突こうと踏み込みます。これがカウンターアタックです。','猫がネズミの剣を受け、剣先を上に外します。','猫が受けた直後に右腕を伸ばし、右足で踏み込んで突き返します。','猫の剣先だけがネズミの胴に届きました。','猫が右足を引き、二匹が元の間合いに戻ります。'];
function locate(t){const _q6q=[12,65,111,131,159,184].filter(f=>t>=f/240).length;return {t,index: _q6q,short:_q6o.labels[_q6q],hint:_q6p[_q6q],back:false}}
function phase(t){
const f=t*240,v=C.phase(t);
const ease=(a,b)=>{const x=R.clamp((f-a)/(b-a));return x*x*(3-2*x)};
if(f<102){
const a=C.phase(0),_q6r=ease(10,54)*(1-ease(62,98));
const step=R.sample('cat','advance',R.clamp((f-8)/55)).pose;
step.strideScale=1.35;
const _q6s=ease(100,120);
Object.assign(v,{step,lunge:0,depth:0,invite:.73*_q6r,clear:0,block:0,
drawBack:.8*ease(64,96)*(1-ease(106,119)),low:-7*_q6s,tip:a.tip-16*_q6r-48*_q6s});
}
if(f<123){
v.reach=ease(62,103);
v.mouseTime=.38*R.clamp((f-70)/53);
v.drive=R.sample("mouse","lunge",2*v.mouseTime).pose.pelvisZ/(.365*R.LEG);
}
v.tip-=8*ease(131,144)*(1-ease(144,157));
if(f>=180){
const back=M.phase(t);
Object.assign(v,{fold:back.fold,lunge:back.lunge,step:back.step,depth:back.depth});
}
return v;
}
function layout(mode){return {...C.layout(mode),contretemps:true}}
return {track: _q6o,phase,layout,locate};
})();
if(typeof module==='object'&&module.exports)module.exports=ContreTemps;
const FintaTempo=(()=>{
const node=typeof module==='object'&&module.exports;
const C=node?require('./contretemps'):ContreTemps,R=node?require('./rig-short'):ShortRig;
const _q6t={name:'フェイント・イン・タイム',fr:'Finta in tempo',duration:8,
labels:['構え','誘い','見せる','かわす','突き','着突','復帰'],landmarks:[0,48,86,118,143,167,240].map(f=>f/240)};
const _q6u=['㉕と同じ誘いから始まります。ネズミの剣先がどこを通るか見ましょう。','猫が右腕を伸ばしながら前進し、ネズミの反撃を誘います。','ネズミは突くと見せて、猫の受けを誘います。','猫が剣を上げたとき、ネズミは剣先を下に逃がします。猫の受けは空振りです。','ネズミが剣先を猫の胴に向け直して突きます。','ネズミの突きだけが猫の胴に届きました。','ネズミが右足を引き、二匹が構えに戻ります。'];
function locate(t){const _q6v=[12,65,99,132,153,180].filter(f=>t>=f/240).length;return {t,index: _q6v,short:_q6t.labels[_q6v],hint:_q6u[_q6v],back:false}}
function phase(t){
const f=t*240,v=C.phase(t);
if(f<=64)return v;
const u=(a,b)=>{const x=R.clamp((f-a)/(b-a));return x*x*(3-2*x)};
const high=u(87,116)*(1-u(206,239)),dip=u(76,111)*(1-u(122,156));
const _q6w=R.clamp(Math.min((f-120)/36,(209-f)/33));
const _q6x=.38*_q6w;
const _q6y=R.sample('mouse','lunge',_q6x*2).pose.pelvisZ/(.365*R.LEG);
const _q6z=u(120,157)*(1-u(176,202));
const _q70=R.sample("mouse","advance",R.clamp(Math.min((f-80)/40,(239-f)/30))).pose;
return {...v,approach: _q70,lunge:0,depth:0,fold:undefined,invite:.73*(1-u(62,98))+.72*high,clear:0,
mouseTime: _q6x,drive: _q6y,reach:u(62,103)*(1-u(185,218)),out:0,drop:24*dip+3*_q6z,
sway:20*_q6z,drawBack:.8*u(64,96)*(1-u(87,108)),low:-19*high,tip:24-16*(1-u(62,98))-44*high};
}
function layout(mode){return {...C.layout(mode),tempo:true}}
return {track: _q6t,phase,layout,locate};
})();
if(typeof module==='object'&&module.exports)module.exports=FintaTempo;
const IndirectRiposte=(()=>{
const node=typeof module==='object'&&module.exports;
const P=node?require('./reprise'):Reprise,T=node?require('./tempo'):FintaTempo;
const _q71={name:'間接リポスト',fr:'Riposte par dégagement',duration:9,
labels:['構え','攻撃','受け','くぐる','突き','着突','復帰'],landmarks:[0,40,67,126,172,197,270].map(f=>f/270)};
const _q72=['㉖「フェイント・イン・タイム」と見比べて、ネズミが最初に剣を受けるところに注目しましょう。','猫が前進して右足で踏み込みます。','ネズミが猫の剣を高い位置で受け、胴から剣先を外します。','ネズミは剣先を猫の剣の下に通し、突き返す方向を変えます。','猫が高い位置を守る間に、ネズミが右足で踏み込んで胴を狙います。','ネズミの突き返しだけが猫の胴に届きました。','ネズミが右足を引き、二匹が元の間合いに戻ります。'];
function locate(t){const _q73=[13,59,86,157,183,210].filter(n=>t>=n/270).length;return {t,index: _q73,short:_q71.labels[_q73],hint:_q72[_q73],back:false}}
function phase(t){
const f=t*270;
if(f<=71)return P.phase(f/240);
const ease=(a,b)=>{const x=Math.max(0,Math.min(1,(f-a)/(b-a)));return x*x*(3-2*x)};
const v=T.phase(Math.max(65,f-30)/240);
if(f<141){
v.block=1-ease(77,111);
v.reach=ease(83,133);
v.drop=24*ease(89,141);
v.out=0;
}
if(f<113){
const p=P.phase(f/240);
Object.assign(v,{lunge:p.lunge,depth:p.depth,fold:p.fold,parryReturn:p.parryReturn,step:p.step});
}else if(f<146){
const high=ease(113,142);
Object.assign(v,{invite:.72*high,drawBack:0,low:-19*high,tip:24-44*high});
}
return v;
}
function layout(mode){return {...P.layout(mode),indirect:true}}
return {track: _q71,phase,layout,locate};
})();
if(typeof module==='object'&&module.exports)module.exports=IndirectRiposte;
const BrokenAttack=(()=>{
const node=typeof module==='object'&&module.exports;
const P=node?require('./preparation'):Preparation,R=node?require('./rig-short'):ShortRig;
const _q74={name:'攻撃の中断と相手の攻撃',fr:'Interruption de l’attaque',duration:8,
labels:['構え','攻撃','中断','反撃','再開','両灯','復帰'],landmarks:[0,46,86,121,143,168,240].map(f=>f/240)};
const _q75=['猫の右腕と前足を見ましょう。どの時点で攻撃が途切れるでしょうか。','猫が前進しながら腕を伸ばし、上を突くと見せます。','猫が肘を引き、剣先を上げて前進を止めました。まだネズミは構えています。','猫が止まっている間にネズミが右腕を伸ばし、踏み込み始めます。','猫が攻撃を再開します。すでにネズミは猫の胴を狙って突いています。','両方の突きが胴に届きました。種目を切り替えて判定を比べましょう。','二匹が構えに戻り、猫が一歩下がります。'];
function locate(t){const _q76=[10,72,104,128,158,180].filter(f=>t>=f/240).length;return {t,index: _q76,short:_q74.labels[_q76],hint:_q75[_q76],back:false}}
function phase(t){
const f=t*240,ease=(a,b)=>{const s=R.clamp((f-a)/(b-a));return s*s*(3-2*s)};
const v=P.phase(Math.max(0,f-60)/180);
if(f<126)v.step=R.sample('cat','advance',R.clamp((f-9)/49)).pose;
if(f<104){
const _q77=ease(7,41)*(1-ease(49,78)),stop=ease(49,78);
v.invite=.95*_q77;
v.clear=-.9*_q77;
v.tip=-8*_q77-12*stop;
v.low=-3*stop;
v.mouseTime=0;v.drive=0;v.reach=0;
}
return v;
}
function layout(mode){return {...P.layout(mode),pause:true}}
return {track: _q74,phase,layout,locate};
})();
if(typeof module==='object'&&module.exports)module.exports=BrokenAttack;
const Fleche=(()=>{
const node=typeof module==='object'&&module.exports;
const R=node?require('./rig-short'):ShortRig,D=node?require('./duel'):Duel;
const _q78=node?require('./original/atlas.json'):ART_MAP,cam=R.camera(..._q78.camera);
const rest=R.sample('cat').j;
const _q79={name:'フレッシュとすれ違い',fr:'Flèche et dépassement',duration:8,
labels:['構え','腕','加速','着突','左足','通過','停止'],landmarks:[0,30,51,68,92,151,240].map(f=>f/240)};
const _q7a=['猫の後ろにある左足に注目しましょう。','猫が先に右腕を伸ばして胴を狙います。','猫が前に体重を移し、右足で床を押して左足を振り出します。','猫の剣先がネズミの胴に届きました。まだすれ違っていません。','左足が右足を追い越し、前に着地します。','猫は剣先を外し、ネズミの手前を走り抜けます。','猫が完全に通り過ぎたところで試合を止めます。'];
function locate(t){const _q7b=[10,40,66,74,111,190].filter(n=>t>=n/240).length;return {t,index: _q7b,short:_q79.labels[_q7b],hint:_q7a[_q7b],back:false}}
const ease=x=>R.clamp(x)**2*(3-2*R.clamp(x));
const keys=[[0,.00996],[22,.012],[49,.18],[69,.38],[90,.61],[115,1.16],[139,1.7],[165,2.25],[193,2.8],[226,3.145],[240,3.145]];
function progress(f){
let i=1;while(i<keys.length-1&&keys[i][0]<f)i++;
const [a,x]=keys[i-1],[b,y]=keys[i],u=(f-a)/(b-a);
const _q7c=k=>{if(!k||k>=keys.length-1||k===keys.length-2)return 0;
const l=keys[k-1],r=keys[k+1];return (r[1]-l[1])/(r[0]-l[0])};
return x+(y-x)*ease(u)+(b-a)*u*(1-u)*((1-u)*_q7c(i-1)-u*_q7c(i));
}
const _q7d={L:[[44,90,.78],[108,139,1.85],[158,193,2.80],[209,230,3.31]],R:[[82,115,1.31],[132,165,2.4],[186,214,3.00]]};
function phase(t){
const f=t*240,u=(a,b)=>ease((f-a)/(b-a)),run=u(11,56)*(1-u(156,221));
const lift=u(70,103)*(1-u(178,230));
return {f,travel:progress(f),run,lunge:.38*run,counter:true,reply:true,depth:run,
fold:1-u(9,47)+u(77,115),carry:lift,block:0,reach:0,drive:0,mouseTime:0,
out:u(14,49)*(1-u(168,216)),tip:0,side:u(74,138)*.55};
}
function legs(p,v){
const {f,travel}=v,j=p.j,d=p.dimensions;
for(const side of ['L','R'])j[side+'_HIP']=R.add(j.PELVIS,R.sub(rest[side+'_HIP'],rest.PELVIS));
const _q7e=[v.side,0,-travel-j.PELVIS[2]];
const feet={};let _q7f=.49898-.065*v.run+.05*ease((f-70)/25)*(1-ease((f-178)/35))+.045*ease((f-191)/38);
for(const s of ['L','R']){
const a=rest[s+'_ANKLE'];let z=-a[2],lift=0,side=0;
for(const [start,end,goal] of _q7d[s]){
const t=R.clamp((f-start)/(end-start));
z+=(goal-z)*ease(t);lift+=.117*Math.sin(Math.PI*t)**2;
side+=ease(t)*(.55*ease((end-74)/64)-side);
}
const _q7g=[a[0]+side,a[1]+lift,-z],hip=R.add(j[s+'_HIP'],_q7e);
const _q7h=(d.thigh+d.shin-.002)**2-(hip[0]-_q7g[0])**2-(hip[2]-_q7g[2])**2;
_q7f=Math.min(_q7f,_q7g[1]+Math.sqrt(Math.max(0,_q7h)));
feet[s]=_q7g;
p.pose['travel'+s]=z+a[2];p.pose['lift'+s]=lift;
}
_q7e[1]=_q7f-j.PELVIS[1];
for(const k in j)j[k]=R.add(j[k],_q7e);
for(const k of ['origin','guard','tip','pommel'])p.sword[k]=R.add(p.sword[k],_q7e);
for(const s of ['L','R']){
const _q7i=feet[s],_q7j=R.sub(_q7i,j[s+'_ANKLE']);
for(const k of ['ANKLE','TOE','HEEL'])j[s+'_'+k]=R.add(j[s+'_'+k],_q7j);
const turn=ease((f-43)/33);
if(s==='L'){
const a=turn*(-Math.PI/2+.22),co=Math.cos(a),si=Math.sin(a);
for(const k of ['TOE','HEEL']){const [x,y,z]=R.sub(j[s+'_'+k],_q7i);j[s+'_'+k]=R.add(_q7i,[x*co+z*si,y,z*co-x*si]);}
}
const pole=s==='R'?[0,0,-1]:[-.98*(1-turn)-.08,0,.2-1.2*turn];
j[s+'_KNEE']=D.bend(j[s+'_HIP'],_q7i,d.thigh,d.shin,pole);
}
p.art.run=true;p.art.frame=f;
}
function layout(mode){return {mode,w:1600,h:748,riposte:true,counter:true,fleche:true,figures:[{profile:'cat',x:365,y:592,zoom:1},{profile:'mouse',x:1050,y:572,zoom:.8}].filter(x=>mode==='both'||mode===x.profile)}}
function pan(v,mode){return mode==='mouse'?0:545*ease((v.f-81)/137)}
function shadow(c,p){
for(const s of ['R','L']){
const [x,y]=p.j[s+'_ANKLE'],h=p.pose.pose['lift'+s]||0;
c.save();c.translate(x+16,y+26+h*340);c.scale(90,12);
const g=c.createRadialGradient(0,0,0,0,0,1);
g.addColorStop(0,'rgba(60,47,31,'+(.32-h*2)+')');g.addColorStop(1,'rgba(60,47,31,0)');
c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();
}
}
const _q7k=new WeakMap();
function oldLeg(c,img,p){
const S=node?require('./ink-skin'):InkSkin;
let mesh=_q7k.get(img);
if(!mesh){mesh=S.bind({id:'tabbyTurnLeg',joint:'L_HIP',rect:[548,408,172,288],x:-109.5,y:-201.5,size:[120,201.5]},img);_q7k.set(img,mesh)}
S.paint(c,mesh,legWarp(p,'L',true));return true;
}
const _q7l=new WeakMap();
const _q7m=[[0,147],[82,146],[108,136],[131,131],[158,118],[183,103],[206,93],[225,86],[245,81],[307,79]];
function boot(img,side){
let _q7n=_q7l.get(img);if(!_q7n){_q7n={};_q7l.set(img,_q7n)}
const key=side;if(_q7n[key])return _q7n[key];
const S=node?require('./ink-skin'):InkSkin;
const _q7o={id:'tabbyBoot',joint:side+'_HIP',rect:[875,408,307,284],x:-44,y:-183.5,size:[215,198.5]};
const mesh=S.bind(_q7o,img),w=mesh.w,h=mesh.h,_q7p=mesh.data;
const edge=_q7m;
for(let x=0;x<w;x++){
let j=1;while(j<edge.length-1&&x>edge[j][0])j++;
const [a,b]=edge[j-1],[d,e]=edge[j],y=b+(e-b)*(x-a)/(d-a);
for(let v=0;v<h;v++){
const i=(v*w+x)*4;
for(let k=0;k<4;k++)_q7p[i+k]*=ease((v-y+4)/5);
if(side==='L')for(let k=0;k<3;k++)_q7p[i+k]*=.85;
}
}
return _q7n[key]=mesh;
}
function bootPose(p,s,rear){
const A=rear?[-64,-36]:[82,-20],K=rear?[-42,-130]:[109,-116];
const a=p.j[s+'_ANKLE'],k=p.j[s+'_KNEE'];
const u=R.sub(K,A),v=R.sub(k,a),ul=Math.hypot(...u),vl=Math.hypot(...v),co=(u[0]*v[0]+u[1]*v[1])/(ul*vl),si=(u[0]*v[1]-u[1]*v[0])/(ul*vl);
const ux=u[0]/ul,uy=u[1]/ul,_q7q=vl/ul;
const m=[co*(_q7q*ux*ux+uy*uy)-si*((_q7q-1)*ux*uy),si*(_q7q*ux*ux+uy*uy)+co*((_q7q-1)*ux*uy),
co*((_q7q-1)*ux*uy)-si*(_q7q*uy*uy+ux*ux),si*((_q7q-1)*ux*uy)+co*(_q7q*uy*uy+ux*ux)];
m.push(a[0]-m[0]*A[0]-m[2]*A[1],a[1]-m[1]*A[0]-m[3]*A[1]);
const q=rear?[-55,-103]:[77,-101];
return {m,cuff:[m[0]*q[0]+m[2]*q[1]+m[4],m[1]*q[0]+m[3]*q[1]+m[5]]};
}
const _q7r=new WeakMap();
function fur(img,s){
let _q7s=_q7r.get(img);if(!_q7s){_q7s={};_q7r.set(img,_q7s)}
if(_q7s[s])return _q7s[s];
const S=node?require('./ink-skin'):InkSkin,mesh=S.bind({id:'tabbyRunFur',joint:s+'_HIP',rect:[875,408,307,284],x:-44,y:-183.5,size:[215,198.5]},img);
const src=mesh.data.slice(),w=mesh.w,h=mesh.h;
const edge=_q7m;
for(let x=0;x<w;x++){
let j=1;while(j<edge.length-1&&x>edge[j][0])j++;
const [a,b]=edge[j-1],[d,e]=edge[j],line=b+(e-b)*(x-a)/(d-a);
for(let y=0;y<h;y++){
const i=(y*w+x)*4;
const q=y>line-10?Math.max(0,Math.round(line-17-(y-line+10)*.32)):y;
const _q7t=(q*w+x)*4;
const X=mesh.layer.x+x/mesh.sx,Y=mesh.layer.y+y/mesh.sy;
const _q7u=(X-28)*.822+(Y+172)*.569;
let _q7v=10;
for(let dy=-9;dy<=9;dy+=3)for(let dx=-9;dx<=9;dx+=3){
const r=x+dx,t=q+dy;
if(r<0||r>=w||t<0||t>=h||src[(t*w+r)*4+3]<120)_q7v=Math.min(_q7v,Math.hypot(dx,dy));
}
const _q7w=ease(_q7v/8);
const _q7x=24*ease((x-92)/38)*ease((249-x)/23);
const fade=ease((_q7u+28)/65)*(1-ease((y-line-_q7x+5)/15))*_q7w;
for(let k=0;k<4;k++)mesh.data[i+k]=src[_q7t+k]*fade*(k<3&&s==='L'?.85:1);
}
}
const _q7y=S.surface(w,h),g=_q7y.getContext('2d'),tile=g.createImageData(w,h);
for(let i=0;i<mesh.data.length;i+=4){
const _q7z=mesh.data[i+3];tile.data[i+3]=_q7z;
if(_q7z)for(let k=0;k<3;k++)tile.data[i+k]=mesh.data[i+k]*255/_q7z;
}
g.putImageData(tile,0,0);return _q7s[s]=_q7y;
}
function thighPose(p,s){
const H=[28,-172],C=[77,-101],h=p.j[s+'_HIP'],{cuff}=bootPose(p,s,false);
const u=R.sub(C,H),v=R.sub(cuff,h),ul=Math.hypot(...u),vl=Math.hypot(...v);
const ux=u[0]/ul,uy=u[1]/ul,vx=v[0]/vl,vy=v[1]/vl;
const _q80=vl/ul,_q81=.95;
const m=[vx*_q80*ux+vy*_q81*uy,vy*_q80*ux-vx*_q81*uy,vx*_q80*uy-vy*_q81*ux,vy*_q80*uy+vx*_q81*ux];
m.push(h[0]-m[0]*H[0]-m[2]*H[1],h[1]-m[1]*H[0]-m[3]*H[1]);
return m;
}
function thigh(c,img,p,s){
c.save();c.transform(...thighPose(p,s));
c.drawImage(fur(img,s),-44,-183.5,215,198.5);c.restore();
}
function leg(c,img,l,p){
const s=l.id==='tabbyLeadLeg'?'R':'L',rear=s==='L'&&p.pose.art.frame<66;
if(rear)return oldLeg(c,img,p);
thigh(c,img,p,s);
const {m}=bootPose(p,s,rear);
const S=node?require('./ink-skin'):InkSkin,old=legWarp(p,s,rear);
const _q82=[null,null,null,old[3]];
_q82.mapLeg=(x,y)=>{
const q=[m[0]*x+m[2]*y+m[4],m[1]*x+m[3]*y+m[5]];
const b=ease((y+80)/52),r=old.mapLeg(x,y);
return q.map((n,i)=>n+(r[i]-n)*b);
};
S.paint(c,boot(img,s),_q82);return true;
}
function legWarp(p,s,rear=s==='L'&&p.pose.art.frame<66){
const f=p.pose.art.frame;
const H=rear?[-21,-183]:[28,-172],K=rear?[-42,-130]:[109,-116],A=rear?[-64,-36]:[82,-20],h=p.j[s+'_HIP'],k=p.j[s+'_KNEE'],a=p.j[s+'_ANKLE'];
function transform(from,to,From,To,sc=1){
const u=R.sub(to,from),v=R.sub(To,From),lu=Math.hypot(...u),lv=Math.hypot(...v),co=(u[0]*v[0]+u[1]*v[1])/(lu*lv),si=(u[0]*v[1]-u[1]*v[0])/(lu*lv);
return (x,y)=>{const dx=x-from[0],dy=y-from[1],_q83=(dx*u[0]+dy*u[1])/lu,_q84=(-dx*u[1]+dy*u[0])/lu;
const X=(_q83*lv/lu*u[0]-_q84*sc*u[1])/lu,Y=(_q83*lv/lu*u[1]+_q84*sc*u[0])/lu;
return [From[0]+co*X-si*Y,From[1]+si*X+co*Y]};
}
const shin=transform(A,K,a,k);
const U=R.sub(K,H),ul=Math.hypot(...U);
const ux=U[0]/ul,uy=U[1]/ul;
const _q85=transform(H,K,h,k);
function thigh(x,y){
const dx=x-H[0],dy=y-H[1],_q86=dx*ux+dy*uy;
const w=ease((_q86-3)/60),_q87=_q85(x,y);
return [h[0]+dx+(_q87[0]-h[0]-dx)*w,h[1]+dy+(_q87[1]-h[1]-dy)*w];
}
const _q88=Math.atan2(k[1]-a[1],k[0]-a[0])-Math.atan2(K[1]-A[1],K[0]-A[0]);
const roll=Math.max(-.45,Math.min(.93,_q88))*(.18+.82*Math.min(1,(p.pose.pose['lift'+s]||0)/.08));
const co=Math.cos(roll),si=Math.sin(roll),
foot=(x,y)=>[a[0]+co*(x-A[0])-si*(y-A[1]),a[1]+si*(x-A[0])+co*(y-A[1])];
const tr=[null,null,null,[1,0,0,1,a[0]-A[0],a[1]-A[1]]];
tr.mapLeg=(x,y)=>{
const w=rear?ease((y+157)/47):ease((y+.46*(x-82)+140)/34),b=rear?ease((y+85)/42):ease((y+80)/52);
const X=thigh(x,y),Y=shin(x,y),Z=foot(x,y);
if(rear){const _q89=ease((f-43)/23);Z[0]+=_q89*(18+Math.max(0,x-A[0])*.64)*ease((y+61)/35);}
return X.map((v,i)=>(v*(1-w)+Y[i]*w)*(1-b)+Z[i]*b);
};
return tr;
}
return {track: _q79,locate,phase,layout,legs,pan,leg,thighPose,bootPose,legWarp,shadow};
})();
if(typeof module==='object'&&module.exports)module.exports=Fleche;
const LessonView=(()=>{
const node=typeof module==='object'&&module.exports;
const _q8a=node?require('./lessons/signals.json'):SIGNALS;
const _q8b=node?require('./lessons/rulings.json'):RULINGS;
const tr=x=>typeof I18n==='undefined'?x:I18n.t(x),_q8c=()=>typeof I18n!=='undefined'&&I18n.active;
const _q8d={foil:'フルーレ',epee:'エペ'};
function state(id,t,weapon){
const _q8e=_q8b[id];
if(!_q8e)return {common:true};
const data={..._q8e.shared,..._q8e[weapon]};
const cue=_q8a[data.signals].filter(e=>t>=e.at).pop();
return {common:!_q8e[weapon],cue,title:cue?data.title:'判定のポイント',text:cue?data.text:data.prompt,article:cue?data.article:''};
}
function mount(){
const $=id=>document.getElementById(id),nav=[...document.querySelectorAll('[data-weapon]')];
const _q8f=()=>location.hash==='#epee'?'epee':'foil';
let _q8g=_q8f(),last='',id='fleche',t=0,mode='both';
function refresh(){
const _q8h=state(id,t,_q8g),_q8i=!!_q8b[id],both=_q8i&&mode==='both',cue=_q8h.cue;
const mark=both&&!!cue&&t<=({fleche:72/240,pause:179/240,indirect:209/270,tempo:179/240,contretemps:183/240,redouble:187/240,reprise:183/240,miss:183/240,reply:183/240,derobement:128/180,linebeat:128/180,line:128/180,preparation:120/180,simultaneous:79/120,contest:.675,remise:.675,beat:.75,feint:.75,forearm:.56,thigh:.56}[id]||0);
const key=[mark,_q8g,id,mode,cue?.at,$('show-lights').checked,$('show-notes').checked].join('.');
const _q8j=tr(_q8d[_q8g])+' ｜ '+$('water-title').textContent+' ｜ Fencing Rules';
if(document.title!==_q8j)document.title=_q8j;
if(last===key)return;
const alt=_q8g==='foil'?'epee':'foil';
$('compare').hidden=_q8h.common;
$('compare').href='#'+alt;
$('compare').textContent=tr('同じ場面を'+_q8d[alt]+'で見る');
last=key;
$('reply-contact').hidden=!['pause','derobement','linebeat','line','preparation','simultaneous','contest'].includes(id)||!mark||!$('show-notes').checked;
$('arm-contact').dataset.target=id;
$('reply-contact').dataset.target=id;
$('arm-contact').hidden=!mark||!$('show-notes').checked;
for(const el of nav)el.setAttribute('aria-current',el.dataset.weapon===_q8g?'page':'false');
$('lesson-tools').hidden=mode==='original';
$('scope').textContent=tr((!both||_q8h.common)?'フルーレ・エペ共通':_q8d[_q8g]+'の判定');
$('lights-option').hidden=!both;
$('to-hit').hidden=!both;
$('lamps').hidden=!both||!$('show-lights').checked;
$('notes').hidden=!both||!$('show-notes').checked;
$('advance-hint').hidden=mode==='original'||!$('show-notes').checked;
$('shot-label').textContent=tr(cue?'判定時':'判定前');
for(const who of ['cat','mouse']){
const el=$(who+'-lamp'),_q8k=cue?.[who]||'off';
el.dataset.color=_q8k;
el.textContent=tr(({off:'消灯',red:'赤',green:'緑',white:'白'})[_q8k]);
}
if(both){
$('judgement').textContent=tr(_q8h.title);
$('reason').textContent=_q8c()?(cue?I18n.decision(id,_q8g,_q8h.common,_q8h.text):I18n.observation(id,_q8h.text)):_q8h.text;
$('article').textContent=_q8h.article?'FIE '+(_q8c()?I18n.article(_q8h.article):_q8h.article):'';
}
}
function change(){_q8g=_q8f();refresh()}
window.addEventListener('hashchange',change);
$('show-lights').onchange=$('show-notes').onchange=refresh;
return (lesson,progress,profile)=>{id=lesson;t=progress;mode=profile;refresh()};
}
return {state,mount};
})();
if(typeof module==='object'&&module.exports)module.exports=LessonView;
const Marche=(()=>{
'use strict';
const R=typeof module==='object'&&module.exports?require('./rig-short.js'):ShortRig;
const {add,sub,mul,dot,cross,len,unit,rad,clamp}=R;
const _q8l=R.MOTIONS.find(m=>m.id==='advance').duration;
const _q8m=[0,.30,.47,.67,1];
const _q8n=[
{at:0,short:'構え',hint:'右手に剣を持ち、右足を前に構えます。'},
{at:.07,short:'右足を出す',hint:'左足で支え、右足を低く前へ出します。'},
{at:.40,short:'右足の着地',hint:'右のかかとから着地します。'},
{at:.51,short:'左足を寄せる',hint:'右足で支え、左足を同じ距離だけ前へ運びます。'},
{at:.86,short:'前進完了',hint:'元の足幅に戻り、次の動きに備えます。'}
];
const _q8o=t=>_q8n.reduce((a,v,i)=>t>=v.at?i:a,0);
function ease(t,a,b){
const x=clamp((t-a)/(b-a));return x*x*(3-2*x);
}
function rotate(v,n,a){
const co=Math.cos(a);
return add(add(mul(v,co),mul(cross(n,v),Math.sin(a))),mul(n,dot(n,v)*(1-co)));
}
const {bend}=typeof module==="object"&&module.exports?require("./duel"):Duel;
function sample(profile,progress,cam,back=false,stride=1){
const t=clamp(progress),p=R.sample(profile,back?'retreat':'advance',t),j=p.j;
if(!back&&stride!==1){
const dim=p.dimensions,_q8p=key=>[0,0,p.pose[key]*(1-stride)*R.PROFILES[profile].scale];
for(const key of Object.keys(j)){
const foot=/^[RL]_(TOE|HEEL|ANKLE)$/.test(key);
j[key]=add(j[key],_q8p(foot?'travel'+key[0]:'pelvisZ'));
}
for(const key of ['origin','guard','tip','pommel'])p.sword[key]=add(p.sword[key],_q8p('pelvisZ'));
for(const k of ['travelR','travelL','pelvisZ'])p.pose[k]*=stride;
j.R_KNEE=bend(j.R_HIP,j.R_ANKLE,dim.thigh,dim.shin);
j.L_KNEE=bend(j.L_HIP,j.L_ANKLE,dim.thigh,dim.shin,unit([-.976,0,.218]));
}
if(back){
const _q8q=.24*R.LEG,_q8r=[0,0,-_q8q*R.PROFILES[profile].scale];
for(const id of Object.keys(j))j[id]=add(j[id],_q8r);
for(const id of ['origin','guard','pommel','tip'])p.sword[id]=add(p.sword[id],_q8r);
for(const id of ['travelL','travelR','pelvisZ'])p.pose[id]+=_q8q;
}
const roll=back?rad(4)*ease(t,.48,.64)*(1-ease(t,.67,.85)):rad(10.5)*ease(t,.07,.236)*(1-ease(t,.385,.545));
if(roll>0){
for(const id of ['R_ANKLE','R_TOE'])
j[id]=add(j.R_HEEL,rotate(sub(j[id],j.R_HEEL),[1,0,0],roll));
j.R_KNEE=bend(j.R_HIP,j.R_ANKLE,p.dimensions.thigh,p.dimensions.shin);
}
const _q8s=ease(t,.13,.85),_q8t=Math.sin(Math.PI*_q8s);
const arm=rad(.53)*_q8t;
const head=rad(.62)*(Math.sin(Math.PI*ease(t,.10,.56))-.61*Math.sin(Math.PI*ease(t,.50,.94)));
if(t>.07&&t<.97){
const _q8u=(v,o,a)=>add(o,rotate(sub(v,o),cam.toward,a));
for(const k of ['R_ELBOW','R_WRIST','R_HAND'])j[k]=_q8u(j[k],j.R_SHOULDER,arm);
for(const k of ['origin','guard','tip','pommel'])p.sword[k]=_q8u(p.sword[k],j.R_SHOULDER,arm);
p.sword.axis=rotate(p.sword.axis,cam.toward,arm);
j.HEAD=_q8u(j.HEAD,j.NECK,head);
}
const arc=(a,b)=>t<=a||t>=b?0:Math.sin(Math.PI*ease(t,a,b));
const _q8v={
roll,arm:-arm,head:-head,
cape:(back?-1:1)*rad(2.55*arc(.17,.77)-.8*arc(.69,.99)),
tail:(back?-1:1)*rad((profile==='cat'?4.1:5.3)*(arc(.14,.66)-.57*arc(.50,.99)))
};
p.art=_q8v;
return p;
}
const _q8w=[
{at:0,short:'構え',hint:'右足を前に構え、左足から下がります。'},
{at:.07,short:'左足',hint:'右足で支え、左足を低く後ろへ引きます。'},
{at:.40,short:'着地',hint:'左足が着くまで、右足はその場に残します。'},
{at:.51,short:'右足',hint:'左足で支え、右足を同じ距離だけ引きます。'},
{at:.86,short:'完了',hint:'右足を前にしたまま、元の足幅に戻ります。'}
];
const _q8x=typeof module==='object'&&module.exports?require('./fente'):Fente;
const _q8y=typeof module==='object'&&module.exports?require('./esquive'):Esquive;
const _q8z=[
'右手に剣を持ち、右足を前にして向かい合います。',
'猫は右足を前へ、ネズミは左足を後ろへ。',
'猫の右足とネズミの左足が着地します。',
'猫は左足を寄せ、ネズミは右足を引きます。',
'二匹とも元の足幅に戻り、間合いを保ちます。'
];
const _q90=typeof module==='object'&&module.exports?require('./counter'):Counter;
const _q91=typeof module==='object'&&module.exports?require('./forearm'):Forearm;
const _q92=typeof module==='object'&&module.exports?require('./thigh'):Thigh;
const _q93=typeof module==='object'&&module.exports?require('./feint'):Feint;
const beat=typeof module==='object'&&module.exports?require('./beat'):Beat;
const _q94=typeof module==='object'&&module.exports?require('./remise'):Remise;
const _q95=typeof module==='object'&&module.exports?require('./simultaneous'):Simultaneous;
const _q96=typeof module==='object'&&module.exports?require('./preparation'):Preparation;
const line=typeof module==='object'&&module.exports?require('./line'):PointLine;
const _q97=typeof module==='object'&&module.exports?require('./linebeat'):LineBeat;
const _q98=typeof module==='object'&&module.exports?require('./derobement'):Derobement;
const _q99=typeof module==='object'&&module.exports?require('./reply'):CounterRiposte;
const miss=typeof module==='object'&&module.exports?require('./miss'):MissRemise;
const _q9a=typeof module==='object'&&module.exports?require('./reprise'):Reprise;
const _q9b=typeof module==='object'&&module.exports?require('./redouble'):Redoublement;
const _q9c=typeof module==='object'&&module.exports?require('./contretemps'):ContreTemps;
const _q9d=typeof module==='object'&&module.exports?require('./tempo'):FintaTempo;
const _q9e=typeof module==='object'&&module.exports?require('./indirect'):IndirectRiposte;
const _q9f=typeof module==='object'&&module.exports?require('./pause'):BrokenAttack;
const _q9g=typeof module==='object'&&module.exports?require('./fleche'):Fleche;
const _q9h=typeof module==='object'&&module.exports?require('./contest'):Contest;
const _q9i=typeof module==='object'&&module.exports?require('./riposte'):Riposte;
const _q9j=typeof module==='object'&&module.exports?require('./exchange'):Exchange;
const _q9k={
fleche:_q9g.track,pause:_q9f.track,indirect:_q9e.track,tempo:_q9d.track,contretemps:_q9c.track,redouble:_q9b.track,reprise:_q9a.track,miss:miss.track,reply:_q99.track,derobement:_q98.track,linebeat:_q97.track,line:line.track,preparation:_q96.track,simultaneous:_q95.track,contest:_q9h.track,remise:_q94.track,beat:beat.track,feint:_q93.track,thigh:_q92.track,forearm:_q91.track,counter:_q90.track,riposte:_q9i.track,exchange:_q9j.track,
duel:{name:'間合いを保つ',fr:'Marche · Rompre',labels:['構え','一歩目','着地','足を寄せる','完了'],landmarks: _q8m,duration: _q8l},
fente:_q8x.track,
evade:_q8y.track,
advance:{name:'前進（マルシェ）',fr:'Marche',labels:['構え','右足','着地','左足','完了'],landmarks: _q8m,duration: _q8l},
retreat:{name:'後退（ロンペ）',fr:'Rompre',labels:['構え','左足','着地','右足','完了'],landmarks: _q8m,duration: _q8l},
pair:{name:'前進と後退',fr:'Marche · Rompre',labels:['構え','前進','切替','後退','完了'],landmarks:[0,.19,.50,.72,1],duration:_q8l*2}
};
function locate(id,v){
if(id==='fleche')return _q9g.locate(v);
if(id==='pause')return _q9f.locate(v);
if(id==='indirect')return _q9e.locate(v);
if(id==='tempo')return _q9d.locate(v);
if(id==='contretemps')return _q9c.locate(v);
if(id==='redouble')return _q9b.locate(v);
if(id==='reprise')return _q9a.locate(v);
if(id==='miss')return miss.locate(v);
if(id==='reply')return _q99.locate(v);
if(id==='derobement')return _q98.locate(v);
if(id==='linebeat')return _q97.locate(v);
if(id==='line')return line.locate(v);
if(id==='preparation')return _q96.locate(v);
if(id==='simultaneous')return _q95.locate(v);
if(id==='contest')return _q9h.locate(v);
if(id==='remise')return _q94.locate(v);
if(id==='beat')return beat.locate(v);
if(id==='feint')return _q93.locate(v);
if(id==='thigh')return _q92.locate(v);
if(id==='forearm')return _q91.locate(v);
if(id==='counter')return _q90.locate(v);
if(id==='riposte')return _q9i.locate(v);
if(id==='exchange')return _q9j.locate(v);
if(id==='duel'){
const _q9l=_q8o(v);return {t:clamp(v),back:false,index: _q9l,hint:_q8z[_q9l],short:_q9k.duel.labels[_q9l]};
}
if(id==='fente')return _q8x.locate(v);
if(id==='evade')return _q8y.locate(v);
const pair=id==='pair',back=id==='retreat'||pair&&v>=.5;
const t=pair?clamp(v*2-(back?1:0)):clamp(v);
const i=_q8o(t),step=(back?_q8w:_q8n)[i];
const _q9m=pair?(v<.035?0:v<.43?1:v<.535?2:v<.93?3:4):i;
const hint=pair&&_q9m===2?'前進が完了。構えを保ち、次は左足から下がります。':(pair?(back?'後退　':'前進　'):'')+step.hint;
return {t,back,index: _q9m,hint,short:step.short};
}
return {sample,duration: _q8l,phase: _q8o,phases: _q8n,landmarks: _q8m,tracks: _q9k,locate};
})();
if(typeof module==='object'&&module.exports)module.exports=Marche;
const InkSkin=(()=>{
'use strict';
const node=typeof module==='object'&&module.exports;
const R=node?require('./rig-short.js'):ShortRig;
const {sub,add,dot,cross,unit,mul}=R;
function surface(w,h){
if(node){
const art=require('node:module').createRequire(__dirname+'/../artwork/package.json');
return art('@napi-rs/canvas').createCanvas(w,h);
}
const el=document.createElement('canvas');el.width=w;el.height=h;return el;
}
const _q9n=new WeakMap();
const _q9o=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function weights(x,y,near,cat){
const leg=near?_q9o(-33,49,x+Math.max(0,y+124)*.7):_q9o(-193,-133,y);
const calf=near?(cat?_q9o(-153,-98,y+.31*(x-82)):_q9o(-148,-79,y+.10*(x-90)))
:_q9o(-164,-103,y);
const foot=near?_q9o(-61,-22,y+.09*(x-82)):_q9o(-78,-41,y);
return [(1-leg)*(1-foot),leg*(1-calf)*(1-foot),leg*calf*(1-foot),foot];
}
function armWeights(x,y){
const _q9p=_q9o(25,137,x+.65*(y+204));
return [1-_q9p,_q9p,0,0];
}
function bind(layer,source){
const [ox,oy,w,h]=layer.rect,[width,height]=layer.size;
const near=layer.joint==='R_HIP',cat=layer.id.startsWith('tabby');
const _q9q=surface(w,h).getContext('2d',{willReadFrequently:true});
_q9q.drawImage(source,ox,oy,w,h,0,0,w,h);
const data=_q9q.getImageData(0,0,w,h).data;
for(let i=0;i<data.length;i+=4){
const f=data[i+3]/255;
data[i]*=f;data[i+1]*=f;data[i+2]*=f;
}
const cols=Math.ceil(width/9),rows=Math.ceil(height/9);
const _q9r=[],_q9s=[];
for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
const u=i*w/cols,v=j*h/rows,x=layer.x+u*width/w,y=layer.y+v*height/h;
_q9r.push({x,y,u,v,weights:layer.joint==='R_SHOULDER'?armWeights(x,y):weights(x,y,near,cat),X:0,Y:0});
if(!i||!j)continue;
const d=_q9r.length-1,b=d-cols-1,c=d-1,a=b-1;
let _q9t=false;
for(let q=Math.max(0,Math.floor(_q9r[a].v)-1);q<=Math.min(h-1,v+1)&&!_q9t;q++)
for(let r=Math.max(0,Math.floor(_q9r[a].u)-1);r<=Math.min(w-1,u+1);r++)
if(data[(q*w+r)*4+3]){_q9t=true;break}
if(_q9t)_q9s.push([_q9r[a],_q9r[b],_q9r[d]],[_q9r[a],_q9r[d],_q9r[c]]);
}
const _q9u=surface(w+340,h+230),ctx=_q9u.getContext('2d');
const _q9v=ctx.createImageData(_q9u.width,_q9u.height);
return {layer,points: _q9r,faces: _q9s,canvas: _q9u,ctx,output: _q9v,data,w,h,sx:w/width,sy:h/height};
}
function translation(a,b){return [1,0,0,1,b[0]-a[0],b[1]-a[1]]}
function bone(rest,now,a,b,cam){
const _q9w=rest.j[a],end=rest.j[b],p=now.j[a],q=now.j[b];
const u=unit(sub(rest.pose.j[b],rest.pose.j[a])),v=unit(sub(now.pose.j[b],now.pose.j[a]));
const k=cross(u,v);
const dx=end[0]-_q9w[0],dy=end[1]-_q9w[1],len=Math.hypot(dx,dy),nx=-dy/len,ny=dx/len;
const _q9x=sub(mul(cam.right,nx),mul(cam.up,ny)),r=cross(k,_q9x);
const [wx,wy]=cam.project(add(add(_q9x,r),mul(cross(k,r),1/(1+dot(u,v)))));
const tx=(q[0]-p[0])/len,ty=(q[1]-p[1])/len;
const ma=tx*ny+wx*nx,mb=ty*ny+wy*nx,mc=-tx*nx+wx*ny,md=-ty*nx+wy*ny;
return [ma,mb,mc,md,p[0]-ma*_q9w[0]-mc*_q9w[1],p[1]-mb*_q9w[0]-md*_q9w[1]];
}
function skin(rest,now,key,cam){
if(key==='R_HIP'&&now.pose.art?.fente){
const a=rest.j.R_ANKLE,k=rest.j.R_KNEE,h=rest.j.R_HIP;
const d=sub(now.j.R_KNEE,k),u=sub(now.j.R_HIP,h),r=sub(now.j.R_ANKLE,a);
const m=[null,null,null,translation(a,now.j.R_ANKLE)];
m.mapLeg=(x,y)=>{
const v=R.clamp((x-h[0]+.42*(y-h[1]))/(k[0]-h[0]+.42*(k[1]-h[1])));
const w=R.clamp((y-k[1])/(a[1]-k[1]));
const at=i=>(1-w)*(u[i]*(1-v)+d[i]*v)+w*r[i];
return [x+at(0),y+at(1)];
};
return m;
}
if(key==='L_HIP'&&now.pose.art?.fente){
const a=rest.j.L_ANKLE,k=rest.j.L_KNEE,h=rest.j.L_HIP;
const d=sub(now.j.L_KNEE,k),u=sub(now.j.L_HIP,h),r=sub(now.j.L_ANKLE,a);
const m=[null,null,null,translation(a,now.j.L_ANKLE)];
m.mapLeg=(x,y)=>{
const v=R.clamp((a[1]-y)/(a[1]-k[1])),w=R.clamp((k[1]-y)/(k[1]-h[1]));
const _q9y=a[0]+(k[0]-a[0])*v+(h[0]-k[0])*w;
const _q9z=(x-_q9y)*((u[0]-r[0])/112)*Math.min(1,v*1.7);
return [x+r[0]*(1-v)+d[0]*v+(u[0]-d[0])*w+_q9z*.15,y+r[1]*(1-v)+d[1]*v+(u[1]-d[1])*w+_q9z*.53];
};
return m;
}
if(key==='R_SHOULDER'&&now.pose.art?.counter){
const _qa0=rest.j.R_ELBOW,_qa1=now.j.R_ELBOW;
const m=[null,null,null,translation(rest.j.R_WRIST,now.j.R_WRIST)];
const e=now.pose.pose.extend;
function local(j){
const u=sub(j.R_ELBOW,j.R_SHOULDER),v=sub(j.R_WRIST,j.R_ELBOW);
const a=unit(u),b=unit(v),axis=unit(add(a,b));
return {u,v,n:[-axis[1],axis[0]]};
}
const ref=local(rest.j),dst=local(now.j);
const det=(a,b)=>a[0]*b[1]-a[1]*b[0];
m.mapLeg=(x,y)=>{
const d=sub([x,y],_qa0),k=det(d,ref.n)<0?'u':'v';
const l=det(d,ref.n)/det(ref[k],ref.n);
const f=_q9o(0,.62,Math.abs(l));
const _qa2=v=>[-v[1],v[0]];
const from=unit(add(mul(ref.n,1-f),mul(_qa2(unit(ref[k])),f)));
const to=unit(add(mul(dst.n,1-f),mul(_qa2(unit(dst[k])),f)));
const _qa3=det(ref[k],d)/det(ref[k],from),_qa4=det(d,from)/det(ref[k],from);
return add(_qa1,add(mul(dst[k],_qa4),mul(to,_qa3*(1-.12*e*(1-f)))));
};
return m;
}
if(key==='R_SHOULDER')return [bone(rest,now,key,'R_ELBOW',cam),bone(rest,now,'R_ELBOW','R_WRIST',cam),null,translation(rest.j.R_WRIST,now.j.R_WRIST)];
const k=key[0]+'_';
return [translation(rest.j.PELVIS,now.j.PELVIS),
bone(rest,now,k+'HIP',k+'KNEE',cam),bone(rest,now,k+'KNEE',k+'ANKLE',cam),
k==='R_'?bone(rest,now,'R_HEEL','R_TOE',cam):translation(rest.j.L_ANKLE,now.j.L_ANKLE)];
}
function triangle(mesh,a,b,c){
if(a.Y>b.Y){const t=a;a=b;b=t}
if(a.Y>c.Y){const t=a;a=c;c=t}
if(b.Y>c.Y){const t=b;b=c;c=t}
const ab=b.Y-a.Y,ac=c.Y-a.Y,bc=c.Y-b.Y;
const x1=b.X-a.X,x2=c.X-a.X,det=x1*ac-x2*ab;
if(Math.abs(det)<1e-8)return;
const du=((b.u-a.u)*ac-(c.u-a.u)*ab)/det,dv=((b.v-a.v)*ac-(c.v-a.v)*ab)/det;
const eu=((c.u-a.u)*x1-(b.u-a.u)*x2)/det,ev=((c.v-a.v)*x1-(b.v-a.v)*x2)/det;
const out=mesh.output.data,_qa5=mesh.data,W=mesh.output.width,w=mesh.w,h=mesh.h,skip=w*4;
const _qa6=Math.ceil(c.Y-.5);
for(let y=Math.ceil(a.Y-.5);y<_qa6;y++){
const yy=y+.5,s=a.X+(yy-a.Y)*x2/ac;
const t=yy<b.Y?a.X+(yy-a.Y)*x1/ab:b.X+(yy-b.Y)*(c.X-b.X)/bc;
const left=Math.ceil(Math.min(s,t)-.5),_qa7=Math.ceil(Math.max(s,t)-.5);
let U=a.u+(left+.5-a.X)*du+(yy-a.Y)*eu-.5;
let V=a.v+(left+.5-a.X)*dv+(yy-a.Y)*ev-.5;
for(let x=left,i=4*(W*y+left);x<_qa7;x++,i+=4,U+=du,V+=dv){
if(U<0||V<0||U>=w-1||V>=h-1)continue;
const X=U|0,Y=V|0,sx=U-X,sy=V-Y,j=(w*Y+X)*4;
const l=(1-sx)*(1-sy),m=sx*(1-sy),n=(1-sx)*sy,o=sx*sy;
const _qa8=_qa5[j+3]*l+_qa5[j+7]*m+_qa5[j+skip+3]*n+_qa5[j+skip+7]*o;
if(_qa8<.5)continue;
const f=255/_qa8;
for(let z=0;z<3;z++)out[i+z]=(_qa5[j+z]*l+_qa5[j+4+z]*m+_qa5[j+skip+z]*n+_qa5[j+skip+4+z]*o)*f;
out[i+3]=_qa8;
}
}
}
function place(mesh,transforms){
const {points,sx,sy,layer}=mesh;
const ox=layer.x+transforms[3][4],oy=layer.y+transforms[3][5];
let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity;
for(const v of points){
let x=0,y=0;
if(transforms.mapLeg)[x,y]=transforms.mapLeg(v.x,v.y);
else for(let b=0;b<4;b++){
const w=v.weights[b];if(!w)continue;
const m=transforms[b];
x+=w*(m[0]*v.x+m[2]*v.y+m[4]);
y+=w*(m[1]*v.x+m[3]*v.y+m[5]);
}
v.X=(x-ox)*sx;v.Y=(y-oy)*sy;
x0=Math.min(x0,v.X);x1=Math.max(x1,v.X);y0=Math.min(y0,v.Y);y1=Math.max(y1,v.Y);
}
const x=Math.floor(x0)-1,y=Math.floor(y0)-1;
if(x1-x+1>=mesh.canvas.width||y1-y+1>=mesh.canvas.height)throw Error('Skin bounds '+layer.id);
for(const v of points){v.X-=x;v.Y-=y}
return [ox+x/sx,oy+y/sy];
}
function draw(c,img,layer,rest,now,cam){
let _qa9=_q9n.get(img);if(!_qa9){_qa9=new Map;_q9n.set(img,_qa9)}
let mesh=_qa9.get(layer.id);
if(!mesh){mesh=bind(rest.layers.find(p=>p.id===layer.id),img);_qa9.set(layer.id,mesh)}
paint(c,mesh,skin(rest,now,layer.joint,cam));
}
function paint(c,mesh,transforms){
const [x,y]=place(mesh,transforms);
mesh.output.data.fill(0);
for(const face of mesh.faces)triangle(mesh,face[0],face[1],face[2]);
mesh.ctx.putImageData(mesh.output,0,0);
c.drawImage(mesh.canvas,x,y,mesh.canvas.width/mesh.sx,mesh.canvas.height/mesh.sy);
}
return {draw,paint,bind,place,skin,surface};
})();
if(typeof module==='object'&&module.exports)module.exports=InkSkin;
const MarcheControls=(()=>{
function mount(motion,paint,initial="fleche"){
const tr=x=>typeof I18n==='undefined'?x:I18n.t(x);
const $=id=>document.getElementById(id),_qaa=$('advance-player');
const play=$('advance-play'),_qab=$('advance-reset'),bar=$('advance-time'),loop=$('advance-repeat');
const _qac=[..._qaa.querySelectorAll('[data-rate]')];
let id,_qad,_qae;
function choose(name){
pause();id=name;t=0;_qal='';
const _qaf=motion.tracks[id];
_qae=Math.round(_qaf.duration*1000);
bar.max=String(_qae);
_qaa.querySelector('.full-duration').textContent=' / '+_qaf.duration.toFixed(2);
$('advance-marks').replaceChildren();
_qad=_qaf.landmarks.map((value,i)=>{
const b=document.createElement('button');
b.type='button';b.className='step-mark';
b.textContent=_qaf.labels[i];b.title=motion.locate(id,value).hint;
b.style.left=(100*value)+'%';b.onclick=()=>seek(value);
$('advance-marks').appendChild(b);return b;
});
state();show();
}
let t=0,_qag=false,_qah=1,_qai=false,_qaj=0,last=0,_qak=null,_qal=-1;
function show(){
const step=motion.locate(id,t),i=step.index;
bar.value=String(Math.round(t*_qae));
bar.style.setProperty('--elapsed',(t*100).toFixed(3)+'%');
const sec=(_qae*t/1000).toFixed(2);
$('advance-seconds').textContent=sec;
bar.setAttribute('aria-valuetext',sec+' '+tr('秒')+' · '+step.short);
if(step.hint!==_qal){
_qal=step.hint;
_qad.forEach((b,n)=>n===i?b.setAttribute('aria-current','step'):b.removeAttribute('aria-current'));
$('advance-hint').textContent=step.hint;
}
paint(step.t,step.back);
}
function state(){
const _qam=tr(_qag?'一時停止':t>=1?'もう一度':t>0?'再開':'再生');
$('advance-label').textContent=_qam;
play.setAttribute('aria-label',_qam);
play.classList.toggle('running',_qag);
}
function pause(){
if(_qaj)cancelAnimationFrame(_qaj);
_qag=false;_qaj=0;_qak=null;state();
}
function seek(value){
pause();t=Math.max(0,Math.min(1,value));show();state();
}
function tick(now){
if(!_qag)return;
if(_qak!==null){
if(!_qai){pause();return}
if(now>=_qak){_qak=null;t=0;show()}
}else{
t=Math.min(1,t+Math.max(0,now-last)*_qah/_qae);
show();
if(t>=1){
if(!_qai){pause();return}
_qak=now+640;
}
}
last=now;_qaj=requestAnimationFrame(tick);
}
play.onclick=()=>{
if(_qag){pause();return}
if(t>=1){t=0;show()}
last=performance.now();_qag=true;state();_qaj=requestAnimationFrame(tick);
};
bar.oninput=()=>seek(Number(bar.value)/_qae);
_qab.onclick=()=>seek(0);
loop.onclick=()=>{_qai=!_qai;loop.setAttribute('aria-pressed',String(_qai))};
for(const b of _qac)b.onclick=()=>{
_qah=Number(b.dataset.rate);
for(const k of _qac)k.setAttribute('aria-pressed',String(b===k));
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
choose(initial);
return {pause,seek,choose,get frame(){return motion.locate(id,t)},get time(){return t},setOriginal(active){if(active)pause();_qaa.hidden=active}};
}
return {mount};
})();
const ChestWash=(()=>{
const _qan=new WeakMap();
const fade=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)};
function get(img,layer,surface){
if(_qan.has(img))return _qan.get(img);
const [x0,y0,w,h]=layer.rect,_qao=surface(w,h),c=_qao.getContext('2d');
c.drawImage(img,x0,y0,w,h,0,0,w,h);
const tile=c.getImageData(0,0,w,h),data=tile.data,src=data.slice();
let seed=9423;
const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
for(let y=47;y<229;y++)for(let x=82;x<w;x++){
const i=4*(y*w+x);
if(!src[i+3])continue;
const flow=x+.28*y+2*Math.sin(y*.08+x*.07);
const rag=3*Math.sin(flow*1.3)+1.6*Math.sin(flow*.55);
const mask=fade(92,132,x+rag)*fade(55,103,y+rag)*(1-fade(177,217,y+rag))*
(1-fade(252,261,x)*fade(152,169,y));
if(!mask)continue;
const u=Math.floor(187+36*Math.sin(.028*flow)+5*Math.sin(.15*x)),v=Math.floor(233+28*Math.sin(y*.03+.3*Math.sin(.06*x)));
const _qap=src[4*(v*w+u)+1]-244;
const edge=fade(193,271,x+rag),root=1-fade(55,129,y+.2*(194-x)+rag);
const tint=fade(136,92,x+.25*(y-112)+rag);
const _qaq=_qap*.65+2.6*Math.sin(flow*.4)*Math.sin(y*.073)+4.5*(rnd()-.5);
for(let k=0;k<3;k++){
const _qar=[246,245,239][k]+_qaq-[23,27,32][k]*edge**2-[20,24,29][k]*root-[13,21,33][k]*tint;
data[i+k]+=mask*(_qar-src[i+k]);
}
}
c.putImageData(tile,0,0);c.globalCompositeOperation='source-atop';
function hair(x,y,dx,dy,bend,width,color){
c.fillStyle=color;c.beginPath();c.moveTo(x,y);
c.quadraticCurveTo(x+dx*.5+bend-width*.5,y+dy*.5,x+dx,y+dy);
c.quadraticCurveTo(x+dx*.5+bend+width*.5,y+dy*.5,x,y);c.fill();
}
for(const [x,y,dx,dy,n,alpha] of [[94,79,17,22,15,.18],[104,104,15,19,14,.17],[117,121,12,13,11,.12],[112,162,17,17,12,.17],[141,65,8,16,11,.08],[180,90,5,17,9,.10],[217,102,-3,19,12,.12],[246,119,-5,25,14,.18],[254,153,-6,28,13,.17],[219,186,-5,16,9,.11],[156,171,8,22,11,.08]]){
for(let i=0;i<n;i++){
const s=.34+rnd()*.77;
hair(x+rnd()*20-10,y+rnd()*16-8,dx*s+rnd()*7-3.5,dy*s,(dx>0?-1:1)*(rnd()*4+.6),1.2+rnd()*4.1,'rgba(105,76,48,'+alpha*(.4+rnd())+')');
}
}
for(let i=0;i<165;i++){
const x=108+148*rnd(),y=72+rnd()*122;
hair(x,y,(183-x)*.14,6+rnd()*18,1,1+rnd()*4,'rgba(255,254,245,'+(.12+.32*rnd())+')');
}
for(const a of [[269,114,-6,53,2,8],[266,139,-6,38,-2,4],[265,123,-6,23,0,2],[257,137,-2,26,2,2],[271,106,-3,34,1,3],[260,160,-4,23,0,2]])hair(...a,'#41382cd9');
_qan.set(img,_qao);return _qao;
}
return {get};
})();
if(typeof module==='object'&&module.exports)module.exports=ChestWash;
const FencingArt=(()=>{
const _qas=typeof module==='object'&&module.exports?require('./chest'):ChestWash;
const R=typeof module==='object'&&module.exports?require('./rig-short.js'):ShortRig;
const _qat=typeof module==='object'&&module.exports?require('./original/atlas.json'):ART_MAP;
const _qau=typeof module==='object'&&module.exports?require('./marche.js'):Marche;
const skin=typeof module==='object'&&module.exports?require('./ink-skin.js'):InkSkin;
const _qav=typeof module==='object'&&module.exports?require('./fente'):Fente;
const _qaw=typeof module==='object'&&module.exports?require('./esquive'):Esquive;
const _qax=typeof module==='object'&&module.exports?require('./counter'):Counter;
const _qay=typeof module==='object'&&module.exports?require('./forearm'):Forearm;
const _qaz=typeof module==='object'&&module.exports?require('./thigh'):Thigh;
const _qb0=typeof module==='object'&&module.exports?require('./feint'):Feint;
const beat=typeof module==='object'&&module.exports?require('./beat'):Beat;
const _qb1=typeof module==='object'&&module.exports?require('./remise'):Remise;
const _qb2=typeof module==='object'&&module.exports?require('./simultaneous'):Simultaneous;
const _qb3=typeof module==='object'&&module.exports?require('./preparation'):Preparation;
const line=typeof module==='object'&&module.exports?require('./line'):PointLine;
const _qb4=typeof module==='object'&&module.exports?require('./linebeat'):LineBeat;
const _qb5=typeof module==='object'&&module.exports?require('./derobement'):Derobement;
const _qb6=typeof module==='object'&&module.exports?require('./reply'):CounterRiposte;
const miss=typeof module==='object'&&module.exports?require('./miss'):MissRemise;
const _qb7=typeof module==='object'&&module.exports?require('./reprise'):Reprise;
const _qb8=typeof module==='object'&&module.exports?require('./redouble'):Redoublement;
const _qb9=typeof module==='object'&&module.exports?require('./contretemps'):ContreTemps;
const _qba=typeof module==='object'&&module.exports?require('./tempo'):FintaTempo;
const _qbb=typeof module==='object'&&module.exports?require('./indirect'):IndirectRiposte;
const _qbc=typeof module==='object'&&module.exports?require('./pause'):BrokenAttack;
const _qbd=typeof module==='object'&&module.exports?require('./fleche'):Fleche;
const _qbe=typeof module==='object'&&module.exports?require('./contest'):Contest;
const _qbf=typeof module==='object'&&module.exports?require('./riposte'):Riposte;
const _qbg=typeof module==='object'&&module.exports?require('./exchange'):Exchange;
const duel=typeof module==='object'&&module.exports?require('./duel'):Duel;
const _qbh=R.camera(..._qat.camera),_qbi={};
const ink='#221f1b',hues={R:'#1264b8',L:'#c63b2c',C:'#5c584e'};
const _qbj=new Set(['L_ELBOW','L_WRIST','L_HAND']);
function guardStudy(profile,t,back,stride,aim){
const base=back==='evade'?_qaw.sample(profile,t,_qbh):back==='fente'?_qav.sample(profile,t,_qbh,aim):t||back?_qau.sample(profile,t,_qbh,back,stride):R.sample(profile,'guard',0),j={...base.j};
const _qbk=j.L_SHOULDER,_qbl=1-(base.art?.free||0),a=R.rad(-82*_qbl),b=R.rad(-13*_qbl+28*Math.sin(Math.PI*(base.art?.free||0)));
const ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
for(const id of _qbj){
const [x,y,z]=R.sub(base.j[id],_qbk),_qbm=z*ca-x*sa;
j[id]=R.add(_qbk,[x*ca+z*sa,y*cb-_qbm*sb,_qbm*cb+y*sb]);
}
if(base.art?.free){
const n=_qbh.toward,ang=R.rad(13*base.art.free+12*Math.sin(base.art.free*Math.PI));
for(const id of _qbj){
const u=R.sub(j[id],_qbk);
j[id]=R.add(_qbk,R.add(R.add(R.mul(u,Math.cos(ang)),R.mul(R.cross(n,u),Math.sin(ang))),R.mul(n,R.dot(n,u)*(1-Math.cos(ang)))));
}
}
return {...base,j};
}
function project(profile,t=0,back=false,facing=false,aim=0,action=null){
const pose=guardStudy(profile,t,back,typeof facing==="number"?facing:1,aim),cam=_qbh;
if(action)_qbf.cat(pose,action);
if(action?.travel!=null)_qbd.legs(pose,action);
if(action?.step)_qb3.advance(pose,action.step);
if(facing)duel.balance(pose.j,profile,pose.art?.free||0);
const _qbn=R.PROFILES[profile].scale,_qbo=p=>cam.project(p).slice(0,2).map(x=>x*_qat.units/_qbn);
const j=Object.fromEntries(Object.entries(pose.j).map(([id,p])=>[id,_qbo(p)]));
const _qbp=Object.fromEntries(['origin','guard','tip','pommel'].map(id=>[id,_qbo(pose.sword[id])]));
const _qbq=_qat[profile].map(p=>({...p,rect:p.id==='fieldRearLeg'?[730,1000,135,285]:p.rect,x:j[p.joint][0]+p.offset[0],y:j[p.joint][1]+p.offset[1]}));
return {j,sword: _qbp,layers: _qbq,pose,profile,scale: _qbn,t};
}
function layout(mode='both',portrait=false,small=false,fente=false){
const _qbr=[],add=(profile,x,y,zoom=1)=>_qbr.push({profile,x,y,zoom});
let w=1536,h=652;
if(mode==='both'){
if(small){
w=1320;add('cat',343,578);add('mouse',981,578,.39);
}else if(portrait){
w=912;h=1130;add('cat',315,567);add('mouse',308,1036,.8);
}else{
add('cat',346,577);add('mouse',1041,577,.8);
}
}else if(mode==='original'){w=1408;h=768}
else if(mode==='cat'){w=portrait?918:1064;add(mode,(w-275)/2,579)}
else if(mode==='mouse'){w=portrait?888:1064;add(mode,(w-355*1.05)/2,578,1.05)}
else throw Error('Unknown drawing');
if(fente==='evade'&&mode!=='original'){
for(const fig of _qbr){
fig.x+=fig.profile==='cat'?64:20;
fig.zoom*=.94;fig.y-=14;
}
}else if(fente&&mode!=='original'){
const _qbs=mode==='both'?(small?.78:portrait?.86:.815):portrait?.86:.94;
for(const fig of _qbr){
const cat=fig.profile==='cat';
fig.zoom*=_qbs;
fig.x=mode==='both'?(small?(cat?231:1027):portrait?250:(cat?236:1054)):w*.283;
fig.y-=240*(1-_qbs);
}
}
return {mode,w,h,figures: _qbr,portrait,small};
}
function stroke(c,p,q,col,width){
c.strokeStyle=col;c.lineWidth=width;c.lineCap='round';c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke()
}
function dot(c,p,r,fill){c.fillStyle=fill;c.beginPath();c.arc(...p,r,0,Math.PI*2);c.fill()}
const _qbt=new Map();
function ground(c,mouse,j,track,active){
let seed=mouse?401:217;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
function dab(c,x,y,w,h,col,n){
c.fillStyle=col;
for(let i=0;i<n;i++){
let t=rand()*2-1,u=rand()*2-1,k=Math.sqrt(1-t*t);
c.beginPath();c.ellipse(x+w*t,y+h*k*u,3+rand()*(w*.23+1),.55+rand()*h*.42,(rand()-.47)*.24,0,Math.PI*2);c.fill();
}
}
function pool(x,y,w,h,col,n){
if(!active){dab(c,x,y,w,h,col,n);return}
const key=seed;
let im=_qbt.get(key);
if(!im){
const hw=Math.ceil(w*1.29)+6,hh=Math.ceil(h*1.6+w*.03)+4;
const _qbu=skin.surface(4*hw,4*hh),ctx=_qbu.getContext('2d');
ctx.scale(2,2);dab(ctx,hw,hh,w,h,col,n);
im={paper: _qbu,hw,hh,next:seed};_qbt.set(key,im);
}
seed=im.next;c.drawImage(im.paper,x-im.hw,y-im.hh,2*im.hw,2*im.hh);
}
const rear=[j.L_ANKLE[0]-(mouse?3:8),j.L_HEEL[1]+5];
const lead=[(j.R_HEEL[0]+j.R_TOE[0])/2+6,j.R_TOE[1]+8];
for(const [q,z] of [[lead,track.travelR],[rear,track.travelL]]){
const d=_qbh.project([0,0,-z]);
q[0]+=d[0]*_qat.units;q[1]+=d[1]*_qat.units;
}
c.save();c.translate((rear[0]+lead[0])/2,(rear[1]+lead[1])/2);
c.rotate(Math.atan2(lead[1]-rear[1],lead[0]-rear[0]));
pool(0,0,mouse?153:213,15,'#6861500d',234);
pool(2,0,mouse?126:151,11,'#49423812',126);c.restore();
c.save();c.globalAlpha*=1-.82*R.clamp(track.liftL/.035);
pool(...rear,mouse?25:39,4.8,'#372f2428',86);
c.restore();c.save();c.globalAlpha*=1-.85*R.clamp(track.liftR/.039);
pool(...lead,mouse?47:57,5.6,'#372f2426',95);c.restore();
}
function guide(c,p,zoom){
let {j,sword}=p;
c.save();
for(const white of [true,false]){
for(const e of R.edges){
if(_qbj.has(e.child))continue;
stroke(c,j[e.parent],j[e.child],white?'#fffdf4e0':hues[e.side]||hues.C,white?8:4.6);
}
stroke(c,sword.pommel,sword.guard,white?'#fdfefa':hues.R,white?8:4.5);
}
c.save();c.setLineDash([6,6]);c.globalAlpha=.77;
for(const e of R.edges)if(_qbj.has(e.child)){
stroke(c,j[e.parent],j[e.child],'#fffdf6',6.8);
stroke(c,j[e.parent],j[e.child],hues.L,3.6);
}
c.restore();
for(const [id,pos] of Object.entries(j)){
if(_qbj.has(id)){
const r=id==='L_HAND'?6:4;
dot(c,pos,r+1.5,'#fffdf8');dot(c,pos,r,hues.L);dot(c,pos,r-2,'#fffdf8');
continue;
}
const r=id.endsWith('_HAND')?8.1:5.3;
dot(c,pos,r+2.3,'#fffdf8');dot(c,pos,r,hues[id[1]==='_'?id[0]:'C']);
}
const _qbv=Math.min(55,26/zoom);
c.font='700 '+_qbv+'px "Hiragino Sans","Yu Gothic","Noto Sans CJK JP",sans-serif';
c.textBaseline='middle';c.lineJoin='round';
function callout(key,label,du,dv){
const _qbw=j[key],col=hues[key[0]],dir=Math.sign(du);
const end=[_qbw[0]+du,_qbw[1]+dv];
const _qbx=_qbw.map((n,i)=>n+(end[i]-n)*.115);
stroke(c,_qbx,end,'#fffdf8',6);stroke(c,_qbx,end,col,2.25);
c.textAlign=dir<0?'right':'left';
const x=end[0]+dir*8;
c.lineWidth=7;c.strokeStyle='#fffdf8';c.strokeText(label,x,end[1]);
c.fillStyle=col;c.fillText(label,x,end[1]);
}
callout('R_HAND','右手',66,58);
callout('R_TOE','右足',57,-50);
callout('L_ANKLE','左足',-79,-37);
c.restore();
}
function paintLayer(c,img,l,p,rest){
const _qby=p.pose.art;
if(_qby?.run&&l.id.endsWith('Leg')&&_qbd.leg(c,img,l,p))return;
const bend=(_qby?.fente||_qby?.evade) ? (_qby.arm!==0||_qby.free>0||_qby.setback)&&/(Leg|Right)$/.test(l.id) : _qby&&p.t>.07&&p.t<.86&&l.id.endsWith('Leg');
if(bend){
skin.draw(c,img,l,rest,p,_qbh);
return;
}
let _qbz=0,[x,y]=p.j[l.joint];
if(_qby){
if(l.id.endsWith('Paw')||l.id.endsWith('Right'))_qbz=_qby.arm;
if(l.id.endsWith('Body'))_qbz=_qby.torso||0;
if(l.id.endsWith('Head'))_qbz=_qby.head;
if(l.id.endsWith('Tail')){_qbz=_qby.tail;x-=81;y+=p.profile==='cat'?26:31}
if(l.id.endsWith('Cape')){_qbz=_qby.cape;x+=30;y-=31}
}
if(_qbz){c.save();c.translate(x,y);c.rotate(_qbz);c.translate(-x,-y)}
if(l.id==='tabbyBody')c.drawImage(_qas.get(img,l,skin.surface),l.x,l.y,...l.size);
else c.drawImage(img,...l.rect,l.x,l.y,...l.size);
if(_qbz)c.restore();
}
function drawFigure(c,{profile,x,y,zoom},img,overlay,t,back=false,facing=false,aim=0,posed=null){
const rest=_qbi[profile]||(_qbi[profile]=project(profile));
const p=posed||(t||back||facing?project(profile,t,back,facing,aim):rest),{sword,layers}=p;
c.save();c.translate(x,y);c.scale(zoom,zoom);
if(p.pose.art?.run)_qbd.shadow(c,p);else ground(c,profile==='mouse',rest.j,p.pose.pose,t>0||back);
const _qc0=c.getTransform().a;
const _qc1=Math.max(4.5,1.6/_qc0);
stroke(c,sword.guard,sword.tip,ink,_qc1);
if(_qc0>.50)stroke(c,sword.guard,sword.tip,_qc0<.75?'#c4baaa':'#fffdf3',1.6);
const [tx,ty]=sword.tip;
stroke(c,[tx-3.6,ty+.76],sword.tip,ink,_qc1+0.3);
for(const l of layers){
if(p.pose.art?.fente&&l.id.endsWith(profile==='cat'?'Cape':'RearLeg'))_qav.freeArm(c,p);
paintLayer(c,img,l,p,rest);
if(p.pose.art?.evade&&l.id.endsWith('Body'))_qaw.shoulder(c,p);
}
if(p.pose.art?.fente)_qav.collar(c,p);
if(overlay)guide(c,p,zoom);
c.restore();
}
function render(c,scene,images,overlay=false,t=0,back=false){
const {w,h,figures,mode}=scene;
c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
c.fillStyle='#f9f8f2';c.fillRect(0,0,w,h);
if(mode==='original')c.drawImage(images.original,0,0,w,h);
else{
if(h>900){
c.drawImage(images.hills,0,0,w,636);
c.drawImage(images.hills,0,98,1536,554,0,602,w,h-602);
const haze=c.createLinearGradient(0,574,0,666);
haze.addColorStop(0,'rgba(249,248,242,0)');haze.addColorStop(.31,'rgba(249,248,242,1)');haze.addColorStop(1,'rgba(249,248,242,0)');
c.fillStyle=haze;c.fillRect(0,574,w,92);
}else c.drawImage(images.hills,0,0,w,h);
if(scene.fleche){
const v=_qbd.phase(t),pan=_qbd.pan(v,mode);
c.drawImage(images.hills,-pan*.32,0,w+180,h);c.translate(-pan,0);
for(const fig of [...figures].reverse()){
if(fig.profile==='cat')drawFigure(c,fig,images.players,overlay,v.lunge,'fente',true,19,project('cat',v.lunge,'fente',true,19,v));
else duel.draw(c,fig,images.players,overlay,project('mouse'),ground,stroke,dot,0,_qbf.mouse(duel.mouse(),v));
}
c.restore();return;
}
if(scene.riposte){
const _qc2=scene.pause?_qbc:scene.indirect?_qbb:scene.tempo?_qba:scene.contretemps?_qb9:scene.redouble?_qb8:scene.reprise?_qb7:scene.miss?miss:scene.reply?_qb6:scene.derobement?_qb5:scene.linebeat?_qb4:scene.line?line:scene.preparation?_qb3:scene.simultaneous?_qb2:scene.contest?_qbe:scene.remise?_qb1:scene.beat?beat:scene.feint?_qb0:scene.thigh?_qaz:scene.forearm?_qay:scene.counter?_qax:_qbf,aim=scene.counter?19:4;
const v=_qc2.phase(t),a=project("cat",v.lunge,"fente",true,aim,v),b=_qbf.mouse(duel.mouse(),v);
for(const fig of figures){
if(fig.profile==="cat")drawFigure(c,fig,images.players,overlay,v.lunge,"fente",true,aim,a);
else duel.draw(c,fig,images.players,overlay,project("mouse"),ground,stroke,dot,v.retreat||0,b);
}
if(scene.counter&&scene.mode==='both'){
const f=scene.figures[0],q=a.sword;
c.save();c.translate(f.x,f.y);c.beginPath();c.rect(401,-310,300,300);c.clip();
const _qc3=c.getTransform().a;
stroke(c,q.guard,q.tip,ink,Math.max(4.5,1.6/_qc3));
if(_qc3>.50)stroke(c,q.guard,q.tip,_qc3<.75?'#c4baaa':'#fffdf3',1.6);
stroke(c,[q.tip[0]-3.6,q.tip[1]+.76],q.tip,ink,4.8);
c.restore();
}
if(scene.reply||scene.linebeat||scene.contest||scene.beat||!scene.counter)_qbf.mark(c,scene,t,a,b);
}else for(const fig of figures){
if(scene.duel&&fig.profile==='mouse')duel.draw(c,fig,images.players,overlay,project('mouse'),ground,stroke,dot,scene.exchange?_qbg.retreat(t):t);
else if(scene.exchange)drawFigure(c,fig,images.players,overlay,t,"fente",true,scene.small?30.5:16);
else drawFigure(c,fig,images.players,overlay,t,scene.duel?false:back,scene.duel?(scene.stride||.8):false);
}
}
c.restore();
}
function mount(images){
const tr=x=>typeof I18n==='undefined'?x:I18n.t(x),_qc4=typeof I18n!=='undefined'&&I18n.active;
const $=id=>document.getElementById(id),_qc5=$('art'),_qc6=$('water-stage'),_qc7=$('water-small');
const _qc8={both:'猫とネズミの前進',cat:'猫の前進',mouse:'ネズミの前進',original:'原画の剣を交える場面'};
const _qc9=Course.selected(),_qca=Course.clock(_qau,_qc9);
let mode=_qc9.profile,last='',_qcb;
const duos={duel,exchange: _qbg,riposte: _qbf,counter: _qax,forearm: _qay,thigh: _qaz,feint: _qb0,beat,remise: _qb1,contest: _qbe,simultaneous: _qb2,preparation: _qb3,line,linebeat: _qb4,derobement: _qb5,reply: _qb6,miss,reprise: _qb7,redouble: _qb8,contretemps: _qb9,tempo: _qba,indirect: _qbb,pause: _qbc,fleche: _qbd};
let _qcc=_qc9.track;
const _qcd=LessonView.mount();
const _qce=MarcheControls.mount(_qca,(t,back)=>{
_qcd(_qcc,t,mode);
if(_qcb&&mode!=='original')render(_qcb.c,_qcb.scene,images,_qcb.overlay,t,back);
},_qc9.id);
function update(){
const _qcf=_qc6.clientWidth<675,both=mode==='both',_qcg=mode==='original';
const _qch=['riposte','counter','forearm','thigh','feint','beat','remise','contest','simultaneous','preparation','line','linebeat','derobement','reply','miss','reprise','redouble','contretemps','tempo','indirect','pause','fleche'].includes(_qcc);
const _qci=(_qcc in duos)&&!_qcg,meta=_qau.tracks[_qcc];
const _qcj=_qci?duos[_qcc].layout(mode,_qc7.checked):layout(mode,_qcf,both&&_qc7.checked,_qcc==='evade'?'evade':_qcc==='fente'),_qck=false;
if(_qci)_qcj.stride=_qc7.checked?.39:.8;
const cap=_qcj.w>1200?1.65:2;
const _qcl=Math.min(cap,Math.max(.25,_qc6.clientWidth*(window.devicePixelRatio||1)/_qcj.w));
const key=[_qcc,mode,_qc7.checked,_qcj.w,_qck,Math.round(_qcj.w*_qcl)].join('-');if(key===last)return;
last=key;
_qce.setOriginal(_qcg||_qc9.start===_qc9.end);
$('art-caption').hidden=!(_qcg||both&&_qc7.checked&&!_qch);
$('water-title').textContent=_qcg?'剣の稽古':Course.displayName(_qc9);
$('water-ja-subtitle').hidden=_qcg||_qc4||!_qc9.jaSubtitle;
$('water-french').textContent=_qcg?'Illustration':_qc9.fr;
$('water-french').lang=!_qcg&&_qcc==='tempo'?'it':'fr';
$('scale-control').hidden=!both||_qch;
$('art-caption').textContent=_qcg?'添付原画より　草原での剣の稽古':_qci?(both?duel.hint:mode==='cat'?'猫は手前の右手で剣を持ち、右足を前に出します。':'ネズミは奥の右手で剣を持ち、手前の左手でバランスを取ります。'):both&&_qc7.checked?'原画に近い身長差で表示':both?'解説用にネズミを大きく表示':'右手に剣を持ち、右足を前に出した構え';
if(_qc4)$('art-caption').textContent=tr(both&&_qc7.checked?'原画に近い身長差で表示':'解説用にネズミを大きく表示');
_qc5.setAttribute('aria-label',(_qc4?tr(both?'猫とネズミの':mode==='cat'?'猫の':'ネズミの')+tr(_qc9.name):_qc8[mode].replace('前進',_qc9.name))+(_qck?'。剣を持つ右手と右足が前、左足が後ろ。青は右半身、赤は左半身。破線は体の奥に隠れる部分。':''));
_qc6.dataset.mode=mode;
_qcd(_qcc,_qce.frame.t,mode);
_qc5.width=Math.round(_qcj.w*_qcl);_qc5.height=Math.round(_qcj.h*_qcl);
const c=_qc5.getContext('2d',{alpha:false});c.setTransform(_qc5.width/_qcj.w,0,0,_qc5.height/_qcj.h,0,0);
_qcb={scene: _qcj,overlay: _qck,cap,c};
render(c,_qcj,images,_qck,_qce.frame.t,_qce.frame.back);
_qc6.setAttribute('aria-busy','false');
}
$('to-hit').onclick=()=>_qce.seek(({fleche:68/240,pause:168/240,indirect:197/270,tempo:167/240,contretemps:172/240,redouble:168/240,reprise:168/240,miss:165/240,reply:172/240,derobement:116/180,linebeat:116/180,line:116/180,preparation:.6,simultaneous:.55,contest:.595,remise:.575,beat:.635,feint:.635,thigh:.46,forearm:.46,counter:.46,riposte:.61,exchange:.46})[_qcc]||0);
_qc7.onchange=update;
new ResizeObserver(update).observe(_qc6);
update();$('art-tools').disabled=false;
}
return {project,layout,render,mount,paintLayer,drawFigure};
})();
if(typeof module==='object'&&module.exports)module.exports=FencingArt;
else{
Course.navigation(Course.selected());
const _qcm=([key,url])=>new Promise((resolve,reject)=>{const img=new Image;img.onload=()=>resolve([key,img]);img.onerror=reject;img.src=typeof I18n==='undefined'?url:I18n.asset(url)});
Promise.all(Object.entries(ART_IMAGES).map(_qcm)).then(entries=>FencingArt.mount(Object.fromEntries(entries))).catch(()=>{
document.getElementById('water-stage').textContent=typeof I18n==='undefined'?'原画を読み込めませんでした。ページを再読み込みしてください。':I18n.t('原画を読み込めませんでした。ページを再読み込みしてください。');
});
}