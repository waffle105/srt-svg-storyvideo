const X=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const T=(x,y,s,size=48,color='#244957',weight=600,anchor='start',extra='')=>`<text x="${x}" y="${y}" fill="${color}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" ${extra}>${X(s)}</text>`;
const R=(x,y,w,h,c,r=0,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${extra}/>`;
const O=(x,y,r,c,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${extra}/>`;
const P=(d,c,extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`;
const G=(x,y,s,b,extra='')=>`<g transform="translate(${x} ${y}) scale(${s})" ${extra}>${b}</g>`;
const ink='#214751',teal='#427f7b';

function person({coat=teal,female=false,flip=false,paper=false}={}){
  const skin=paper?'#e9c5a4':'#d7a789',hair=paper?'#344f62':'#354943';
  const body=P('M-31-9Q-3-24 30-8L44 103Q-1 115-43 101Z',coat)+P('M-26 100L-34 222H-8L7 121l15 101h27L29 100Z',paper?'#46647a':'#415b5b')+
    P('M-36 221h29v14h-46q1-10 17-14M22 221h27l16 14H22Z',hair)+
    P('M-29 2Q-54 35-55 77l18 4Q-25 40-11 24',coat)+P('M29 1Q48 27 59 50l37-7 6 15Q57 83 42 63L16 27Z',coat)+
    P('M96 43q17-6 24 2l-1 10-17 3Z',skin)+P('M-10-37v29q13 12 25-1v-29Z',skin)+
    (female?P('M-27-60Q-42-126 5-130 48-128 36-50L26-21H-26Z',hair):'')+
    `<ellipse cx="3" cy="-73" rx="28" ry="39" fill="${skin}"/>`+
    P('M-24-70Q-36-128 7-129q44 2 26 58L19-104Q-2-84-24-70Z',hair)+
    P('M23-81l10 7-10 4',skin)+P('M5-56q9 5 16-2','none','stroke="#a1745c" stroke-width="2.5" stroke-linecap="round"')+
    P('M-9-4L3 14 15-5','none','stroke="#eee8d7" stroke-width="5"')+
    P('M-17 15l-4 74','none','stroke="#fff" opacity=".15" stroke-width="3"');
  return `<g ${flip?'transform="scale(-1 1)"':''} ${paper?'filter="url(#soft-shadow)"':''}>${body}</g>`;
}

function city(color='#a8beb8',paper=false,shanghai=false){
  let b=P('M-250 0v-121h70V0M-165 0v-204h67V0M-84 0v-145h55V0M103 0v-266l33-52 33 52V0M192 0v-176h58V0M268 0v-109h60V0',color);
  if(shanghai)b+=P('M14 0v-228h14V0M-10-2l25-187h12L51-2Z',color)+O(21,-215,32,color)+O(21,-289,15,color)+P('M19-289v-76h4v76Z',color);
  b+=P('M115-256h43v15h-43M-153-185h43v11h-43M204-153h34v12h-34',paper?'#f4f2e8':'#e7eee5');
  if(paper)b+=P('M-98-204l14 12V0h-14M169-266l19 15V0h-19M250-176l15 14V0h-15','#52768c','opacity=".35"');
  return b;
}

function windowUnit(x,y,w=90,h=114){
  return R(x+4,y+8,w,h,'#a57458',8)+R(x,y,w,h,'#f5dcab',7)+R(x+8,y+7,w-16,h-15,'#6d9e9b',3)+P(`M${x+w/2} ${y+7}v${h-15}M${x+8} ${y+h*.53}h${w-16}`,'none','stroke="#efdfbe" stroke-width="7"')+R(x-9,y+h-2,w+18,11,'#e5c18c',3);
}

function tree(x,y,s=1,paper=false){
  return G(x,y,s,P('M-9 0l-8-282h22L11 0Z',paper?'#617e80':'#718570')+P('M-4-180l-78-97M-1-152l78-113','none','stroke="#718570" stroke-width="12"')+
    P('M-118-218Q-191-294-111-357q-11-79 79-77 85-48 123 29 82 1 79 82 62 89-34 130-83 38-144-9-47 31-110-16Z',paper?'#8ba79d':'#91aa84',paper?'filter="url(#soft-shadow)"':'')+
    P('M-93-242q-62-68-7-112 9-46 66-56 16 103-59 168Z',paper?'#b2c4ac':'#b2be91')+
    P('M18-220q82-99 62-161 78 23 66 81-12 76-128 80Z',paper?'#6d9990':'#76987b'));
}

function plant(x,y,s=1,paper=false){
  return G(x,y,s,P('M-41 0l11 78h69L51 0Z',paper?'#d6a586':'#b98762',paper?'filter="url(#soft-shadow)"':'')+P('M5 4v-122M4-20l-38-52M6-30l41-70','none','stroke="#5a7d68" stroke-width="6"')+
    P('M0-53q-65-10-49-71Q-2-117 0-53Z','#6b997c')+P('M9-59q61-21 59-75Q14-130 9-59Z','#8fa77c')+P('M3-91q-34-55-7-91 40 36 7 91Z','#91b29c'));
}

function defs(){return `<defs>
<linearGradient id="sky" x2="0" y2="1"><stop stop-color="#dbece7"/><stop offset="1" stop-color="#f6e7ca"/></linearGradient>
<linearGradient id="wall" x2=".8" y2="1"><stop stop-color="#efc59c"/><stop offset="1" stop-color="#d99572"/></linearGradient>
<linearGradient id="table" x2="0" y2="1"><stop stop-color="#e6c28c"/><stop offset="1" stop-color="#ba875c"/></linearGradient>
<linearGradient id="book" x2="1" y2="1"><stop stop-color="#cc7057"/><stop offset="1" stop-color="#a74e43"/></linearGradient>
<linearGradient id="stage" x2=".3" y2="1"><stop stop-color="#eef3f3"/><stop offset="1" stop-color="#bfd3dd"/></linearGradient>
<linearGradient id="page" x2="0" y2="1"><stop stop-color="#fffdf4"/><stop offset="1" stop-color="#dfdcca"/></linearGradient>
<radialGradient id="sun"><stop stop-color="#fff5cc"/><stop offset="1" stop-color="#efca95" stop-opacity="0"/></radialGradient>
<filter id="soft-shadow" x="-40%" y="-40%" width="190%" height="200%"><feDropShadow dx="10" dy="17" stdDeviation="12" flood-color="#25495c" flood-opacity=".2"/></filter>
<filter id="near-shadow" x="-30%" y="-30%" width="170%" height="180%"><feDropShadow dx="8" dy="10" stdDeviation="5" flood-color="#163c4c" flood-opacity=".18"/></filter>
<filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".6" numOctaves="3" seed="32" stitchTiles="stitch"/><feColorMatrix type="saturate" values="0"/></filter>
</defs>`;}

function subtitle(s){return R(102,964,1716,80,'#173c48',8,'opacity=".93"')+T(960,1019,s,42,'#fff8e6',500,'middle');}
function svg(id,title,b,caption){return `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080" role="img" aria-labelledby="${id}"><title id="${id}">${X(title)}</title>${defs()}<g font-family="Microsoft YaHei, PingFang SC, sans-serif">${b}${R(0,0,1920,1080,'#fff',0,'filter="url(#grain)" opacity=".025"')}${caption?subtitle(caption):''}</g></svg>`;}

function illustratedOpen(scene={},t=0){
  let b=R(0,0,1920,1080,'url(#sky)')+O(1420,225,302,'url(#sun)');
  b+=P('M755 261q172-83 356-27 198-45 430 22 187-28 379 46v200H755Z','#edf0de');
  b+=G(1310,542,.8,city('#afc5bd',false,scene.cityName==='上海'));
  b+=R(45,340,588,464,'url(#wall)',13)+P('M22 372l316-93 318 93Z','#ba785d')+P('M45 377h588v24H45Z','#c18e70','opacity=".6"');
  for(const x of [116,285,454])for(const y of [417,615])b+=windowUnit(x,y,106,116);
  b+=R(659,426,1027,390,'#d8c09c',12)+P('M633 426l553-120 527 120Z','#70968b')+P('M659 446h1027v31H659Z','#c2a47f');
  b+=P('M1008 816V573q0-111 116-111t116 111v243Z','#a28e70')+P('M1031 816V583q0-92 93-92t93 92v233Z','#577c77');
  b+=R(1119,495,7,321,'#d5c7a1')+P('M1034 652h181','none','stroke="#d5c7a1" stroke-width="7"');
  b+=windowUnit(734,544,150,150)+windowUnit(1357,544,150,150)+R(965,800,321,29,'#c2ac8b',4);
  b+=P('M0 793Q650 747 1920 822V1080H0Z','#c9c1a3')+P('M484 1080Q682 870 1118 818l347 1Q1046 905 864 1080Z','#eee0bc');
  b+=P('M0 846q379-77 672-15M1382 854q288-45 538-7','none','stroke="#b4b496" stroke-width="3"');
  b+=tree(70,872,.88)+tree(1834,880,1.21);
  b+=`<ellipse cx="1048" cy="912" rx="267" ry="25" fill="#657e6b" opacity=".17"/>`;
  b+=G(890+28*Math.min(1,t/2),634+Math.sin(t*1.4),1.12,person({coat:'#6d8299'}))+G(1188,634+Math.sin(t*1.4+.6),1.12,person({coat:'#467e76',female:true,flip:true}));
  b+=G(1055,682,1,R(-42,-35,84,74,'#c16f53',5)+P('M-23-8h44M-23 6h35','none','stroke="#f0d7b2" stroke-width="4"'));
  b+=plant(1485,853,.75)+plant(1575,885,.54);
  b+=T(126,151,scene.titleLines?.[0]||'',81,ink,700)+T(126,254,scene.titleLines?.[1]||'',94,ink,700);
  return svg('d-cover','城市生活绘本：社区里的一次相遇',b,'');
}

function illustratedBook(scene={},t=0){
  let b=R(0,0,1920,1080,'#eee4ce')+R(1030,80,720,570,'#c7b18a',16)+R(1051,99,676,525,'url(#sky)',7)+O(1500,257,230,'url(#sun)');
  b+=G(1388,625,.9,city('#8fada4',false,scene.cityName==='上海'))+P('M1274 96v529M1050 391h677','none','stroke="#d5c7a2" stroke-width="15"');
  b+=P('M1023 68q67 225-27 580l90 10q110-310 16-592Z','#f6f0dc')+P('M1740 71q-78 253 13 566l86 7q-53-343 10-565Z','#e4d5b5');
  b+=P('M1051 500L355 1080h780l592-486Z','#fff8d8','opacity=".47"');
  b+=P('M0 807Q770 615 1920 783v297H0Z','url(#table)')+P('M0 852Q871 702 1920 837','none','stroke="#efd6aa" stroke-width="3" opacity=".45"');
  b+=`<ellipse cx="969" cy="812" rx="283" ry="65" fill="#8c654d" opacity=".19" transform="rotate(6 969 812)"/>`;
  b+=G(934,614,1.11,`<g transform="rotate(7)">${R(-154,-204,330,400,'#7c423b',13)}${R(-168,-221,330,400,'url(#book)',13)}${P('M-142-209v376','none','stroke="#e9b596" stroke-width="4" opacity=".45"')}${T(-5,-102,scene.documentLabel||'办事材料',57,'#ffecd0',600,'middle')}${P('M-51-34L-5-72 41-34v58H16v-35h-43v35h-24Z','none','stroke="#f8dfb8" stroke-width="5" stroke-linejoin="round"')}${T(-5,124,scene.cityName||'',40,'#f7d9b2',500,'middle')}</g>`);
  b+=P('M73 1080l286-229q79-64 138-44l178 38q50 10 35 39-9 19-54 14l-133-13q-7 18-25 30L370 1080Z','#dcad8b');
  b+=P('M0 1080l241-205 157 125-73 80Z','#6d8796');
  b+=P('M1756 1080l-267-199q-64-53-125-40l-152 31q-51 10-44 36 6 20 47 17l129-8 151 163Z','#deb08e');
  b+=P('M1920 1080l-233-216-156 129 100 87Z','#537e70');
  b+=plant(1720,672,.98);
  b+=T(127,204,scene.titleLines?.[0]||'',98,ink,700)+T(132,280,scene.titleLines?.[1]||'',39,'#5c7977',500);
  return svg('d-detail','城市生活绘本：窗边的户口簿',b,'');
}


export {X,T,R,O,P,G,person,city,windowUnit,tree,plant,defs,svg,subtitle,illustratedOpen,illustratedBook};
