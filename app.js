(function(){
var CF=(typeof SHOP_CONFIG!=='undefined')?SHOP_CONFIG:{};
var $=function(s,r){return (r||document).querySelector(s);};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function won(n){return Number(n).toLocaleString('ko-KR')+'원';}
var WD='일월화수목금토';
var BAND_URL='https://band.us/n/a9a8baycY0v7u';
var GUS=['중구','남구','북구','동구','울주군'];

/* ===== 품목 (가격은 여기서만 고칩니다) ===== */
var NOTE_PART='현장 추가 부품이 필요할 시 비용이 발생합니다. (필요 시 현장 확인 후 안내)';
var FEE_LINE='※ 단순 변심 취소 시 [[기본 출장비 3만 원 발생]]';
var NOTE_CONN=['분쇄기 철거·식기세척기·절수기 연결 및 추가 부속·작업 시 별도 비용이 발생합니다. (현장 확인 후 안내)',FEE_LINE];
var NOTE_OWN=['**기본 설치비 6만 원 (제품·현장별 금액 상이)**','추가 부속·작업 비용은 현장 확인 후 안내하며, 규격 미일치·설치 불가 시 별도 안내해 드립니다.',FEE_LINE];
/* 안내 문구: 문자열 또는 줄 배열. **굵게**, [[강조 빨강]] 표시를 지원합니다 */
function noteHtml(n){
  return [].concat(n).map(function(l,i){
    var t=String(l).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')
      .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/\[\[(.+?)\]\]/g,'<b class="fee">$1</b>').replace(/\(현장 확인 후 안내\)/g,'<span class="nb">(현장 확인 후 안내)</span>');
    return '<div class="nl'+(i?' nx':'')+'">'+t+'</div>';
  }).join('');
}
var ITEMS=[
 {id:'drain',name:'스텐배수구',price:{nm:130000,ap:100000},
  scope:'작업 범위: 기존 배수구·탈수기·분쇄기 철거 후 설치',
  ex:['싱크볼 상부 사진','싱크볼 하부 사진'],
  slots:['싱크볼 상부 사진','싱크볼 하부 사진'],
  opts:[{id:'dw',l:'식기세척기 연결',c:['설치 필요','설치 불필요']}],
  notice:NOTE_CONN},
 {id:'faucet',name:'주방수전',price:{nm:150000,ap:130000},
  ex:['수도(수전) 정면 사진'],slots:['수도(수전) 정면 사진'],
  opts:[{id:'sv',l:'절수기 연결',c:['설치 필요','설치 불필요']}],notice:NOTE_CONN},
 {id:'hood',name:'주방후드',tel:true,
  ex:['후드 정면 사진','후드 아래 사진'],
  slots:['후드 정면 사진','후드 아래 사진'],
  opts:[{id:'ext',l:'소화기 장착 여부',c:['있음','없음','모름']}]},
 {id:'filter',name:'주방후드필터',tag:'4중 필터',unit:{p:15000,u:'장'},xl:25000,
  ex:['후드 필터 종류 (판넬 사진)','후드 필터 사이즈 확인하는 법'],
  exTitle:'사이즈 확인 방법',
  redNote:'※ 아래 3번 시공 주소에서 아파트 이름을 검색해 선택한 뒤, 평수만 정확히 입력해 주세요.',
  qtyL:'일반 사이즈 수량 (장)',xlL:'특대 사이즈 수량 (장)'},
 {id:'strainer',name:'스텐 걸름망 세트',unit:{p:35000,u:'세트'},
  ex:['스텐 걸름망 세트 (제품 사진)','사용 중인 걸름망 사진 (싱크대 위에서)','씽크대 하부 장 안쪽 스티커 사진'],
  slots:['사용 중인 걸름망 사진 (싱크대 위에서 찍어 주세요)','씽크대 하부 장 안쪽 스티커 사진'],slotNo:[2,3],qtyL:'수량 (세트)'},
 {id:'range',name:'가스렌지·전기렌지',tel:true,
  ex:['제품 전체가 나오게 찍는 사진'],slots:['제품 전체 사진'],
  opts:[{id:'kind',l:'종류',c:['가스렌지','전기렌지']}]},
 {id:'own',name:'보유제품 설치',ask:true,multi:true,
  memo:{l:'설치할 제품 (예: 배수구, 수도, 욕실 샤워기, 기타)',req:true},
  notice:NOTE_OWN},
 {id:'etc',name:'기타 주방·욕실 작업 문의',tag:'별도',consult:true,multi:true,photoOpt:true,
  memo:{l:'어떤 작업이 필요하신가요?',req:true},
  notice:'현장 추가 부품이 필요할 시 비용이 발생하며, 필요 시 현장 확인 후 안내해 드립니다.'}
];
var BYID={};ITEMS.forEach(function(it){BYID[it.id]=it;});

/* ===== 상태 ===== */
var S={sel:{},qty:{filter:1,filter_xl:0,strainer:1},opt:{},photos:{},memo:{},noSticker:false,date:'',time:'',gu:'',apt:'',dong:'',ho:'',name:'',phone:'',consent:false,dateN:14,pyeong:'',fsize:'',aptSel:null,area:null};
var SET={phone:'',ex:{}};
var DEMO=!(CF.ENDPOINT||'').trim();
var MULTI_MAX=6;

/* ===== 설정(문의전화·예시 사진) ===== */
function loadLocalSet(){try{var v=JSON.parse(localStorage.getItem('tku.settings')||'null');if(v){SET.phone=v.phone||'';SET.ex=v.ex||{};}}catch(e){}}
function saveLocalSet(){try{localStorage.setItem('tku.settings',JSON.stringify(SET));}catch(e){toast('저장 공간이 부족해요. 사진 몇 장을 삭제해 주세요.');}}
function phoneNow(){return (SET.phone||CF.PHONE||'').trim();}
function applyPhone(){
  var p=phoneNow(),a=$('#call');
  if(!p&&DEMO){a.hidden=false;a.removeAttribute('href');$('#callNo').textContent='번호 입력 예정';}
  else if(!p){a.hidden=true;}else{a.hidden=false;a.href='tel:'+p.replace(/[^0-9+]/g,'');$('#callNo').textContent=p;}
  $$('.js-call').forEach(function(b){b.hidden=!p;if(p)b.href='tel:'+p.replace(/[^0-9+]/g,'');});
}
function fetchSettings(){
  if(DEMO)return;
  fetch(CF.ENDPOINT+(CF.ENDPOINT.indexOf('?')<0?'?':'&')+'action=settings').then(function(r){return r.json();}).then(function(j){
    if(j&&j.ok){SET.phone=j.phone||'';SET.ex=j.ex||{};saveLocalSet();applyPhone();renderEx();}
  }).catch(function(){});
}

/* ===== 화면 만들기 ===== */
var root=$('#app');
function priceHtml(it){
  if(it.price)return '<div class="pr"><span class="nm">정상가 '+won(it.price.nm)+'</span><span class="ap"><em>앱 가격</em>'+won(it.price.ap)+'</span></div>';
  if(it.unit)return '<div class="pr">'+(it.xl?'일반 ':'')+'1'+it.unit.u+' <span class="ap">'+won(it.unit.p)+'</span>'+(it.xl?'<br>특대 사이즈 1'+it.unit.u+' <span class="ap">'+won(it.xl)+'</span>':'')+'</div>';
  if(it.ask)return '<div class="pr"><span class="tel">문의 · 전화상담</span></div>';
  if(it.tel)return '<div class="pr"><span class="tel">기종·제품별로 달라요 · 전화상담</span></div>';
  return '<div class="pr"><span class="tel">현장 확인 후 안내 · 전화상담</span></div>';
}
function slotHtml(it,i){
  var no=it.slotNo?it.slotNo[i]:(i+1);
  return '<div class="slot" data-item="'+it.id+'" data-i="'+i+'"><div class="t">'+no+'. '+esc(it.slots[i])+(it.slotOpt?' (선택)':(it.sticker===i?'':'<i>*</i>'))+'</div><div class="sl-body"></div></div>';
}
function panelHtml(it){
  var h='<div class="ipanel" id="p-'+it.id+'" hidden>';
  if(it.scope)h+='<div class="scope redt">'+esc(it.scope)+'</div>';
  if(it.tel)h+='<div class="scope">기종·제품별로 가격이 달라 <b>전화상담</b>으로 안내해 드립니다. 사진을 먼저 보내 주시면 상담이 빨라요.<br><a class="js-call" href="#" hidden style="color:var(--red);font-weight:800">☎ 지금 전화상담 하기 <small style="font-weight:700">(누르면 연결됩니다)</small></a></div>';
  if((it.ask||it.consult)&&!it.tel)h+='<div class="scope"><b>전화상담</b>으로 안내해 드립니다.<br><a class="js-call" href="#" hidden style="color:var(--red);font-weight:800">☎ 지금 전화상담 하기 <small style="font-weight:700">(누르면 연결됩니다)</small></a></div>';
  if(it.ex){
    h+='<div class="exlab">'+(it.exTitle||'예시 사진 (이렇게 찍어 주세요)')+'</div><div class="exg">';
    it.ex.forEach(function(t,i){h+='<div class="ex" data-key="'+it.id+'_'+i+'"><div class="exb">예시 사진 준비 중</div><div class="et">'+(i+1)+'. '+esc(t)+'</div></div>';});
    h+='</div>';
  }
  if(it.slots){
    h+='<div class="exlab">내 현장 사진 첨부</div>';
    it.slots.forEach(function(t,i){h+=slotHtml(it,i);});
    if(it.sticker!=null)h+='<label class="ckl"><input type="checkbox" id="noSticker"><span>스티커가 없거나 확인이 어려워요 (3번 사진 없이 접수)</span></label>';
  }
  if(it.multi){
    h+='<div class="exlab">'+(it.photoOpt?'현장 사진 (선택)':'현장 사진 첨부')+'</div><div class="slot" data-item="'+it.id+'" data-multi="1"><div class="t">사진 (최대 '+MULTI_MAX+'장)'+(it.photoOpt?'':'<i>*</i>')+'</div><div class="mth"></div><div class="sbtns"><label>촬영<input type="file" accept="image/*" capture="environment" data-m="'+it.id+'"></label><label>앨범에서 선택<input type="file" accept="image/*" multiple data-m="'+it.id+'"></label></div></div>';
  }
  if(it.opts)it.opts.forEach(function(o){
    h+='<div class="opt" data-opt="'+it.id+'.'+o.id+'"><div class="ol">'+esc(o.l)+' <span style="color:var(--red)">*</span></div><div class="seg">'+o.c.map(function(c){return '<label><input type="radio" name="o_'+it.id+'_'+o.id+'" value="'+esc(c)+'"><span>'+esc(c)+'</span></label>';}).join('')+'</div></div>';
  });
  if(it.qtyL){
    var st=function(key,label,val,min){return '<div class="qrow"><span class="ql">'+esc(label)+'</span><div class="stp"><button type="button" data-q="'+key+'" data-d="-1" aria-label="줄이기">−</button><input type="number" inputmode="numeric" min="'+min+'" max="99" value="'+val+'" data-qi="'+key+'" aria-label="수량"><button type="button" data-q="'+key+'" data-d="1" aria-label="늘리기">+</button></div></div>';};
    h+=st(it.id,it.qtyL,1,1);
    if(it.xl)h+=st(it.id+'_xl',it.xlL,0,0)+'<p class="hint" style="margin:0">특대 사이즈는 해당될 때만 수량을 넣어 주세요. (사진 확인 후 사이즈 확정)</p>';
    h+='<p class="sub2" id="sub-'+it.id+'"></p>';
  }
  if(it.memo)h+='<label class="f" style="margin-top:12px">'+esc(it.memo.l)+(it.memo.req?' <span style="color:var(--red)">*</span>':'')+'<textarea class="t" data-memo="'+it.id+'" maxlength="300" placeholder="자세히 적어 주시면 상담이 빨라요"></textarea></label>';
  if(it.redNote)h+='<p class="redt">'+esc(it.redNote)+'</p>';
  if(it.notice)h+='<div class="note">'+noteHtml(it.notice)+'</div>';
  return h+'</div>';
}
function admVisible(){try{if(localStorage.getItem('tku.adm'))return true;}catch(e){}return /[?&]admin=/.test(location.search);}
function buildForm(){
  var h='';
  h+='<div class="demo" id="demoBar" hidden>미리보기(시험) 모드 · 접수해도 실제로 전송되지 않습니다.</div>';
  h+='<div class="pend" id="pend" hidden><span id="pendT"></span><button type="button" id="pendBtn">다시 보내기</button></div>';
  h+='<div id="vForm">';
  h+='<section class="card"><h2>1. 시공·접수 항목 선택</h2><p class="sub">필요한 항목을 눌러 선택하세요. 여러 개 선택할 수 있어요.</p>';
  ITEMS.forEach(function(it){
    h+='<div class="item" id="i-'+it.id+'"><button type="button" class="ihead" data-tog="'+it.id+'" aria-expanded="false"><span class="ck"></span><span class="it"><b>'+esc(it.name)+(it.tag&&!it.unit?'<span class="tag">'+esc(it.tag)+'</span>':'')+(it.unit&&it.tag?'<span class="tag">'+esc(it.tag)+'</span>':'')+'</b>'+priceHtml(it)+'</span></button>'+panelHtml(it)+'</div>';
  });
  h+='</section>';
  h+='<section class="card"><h2>2. 희망 방문일·시간</h2><p class="sub">원하시는 날짜를 선택하세요. <b class="redt">희망일이라도 일요일은 휴무입니다.</b></p><div class="dates" id="dates"></div><button type="button" class="more" id="moreD">날짜 더 보기</button>';
  h+='<div class="opt" id="timeBox" style="margin-top:14px"><div class="ol" style="font-size:14px;font-weight:700;margin-bottom:6px">시간대 <span style="color:var(--red)">*</span></div><div class="seg"><label><input type="radio" name="time" value="오전"><span>오전</span></label><label><input type="radio" name="time" value="오후"><span>오후</span></label><label><input type="radio" name="time" value="시간대 협의(통화)"><span>시간대 협의(통화)</span></label></div></div></section>';
  h+='<section class="card"><h2>3. 시공 주소 (울산)</h2><p class="sub">시공 지역: 울산광역시 중구 · 남구 · 북구 · 동구 · 울주군</p>';
  h+='<label class="f">지역 선택<select class="t" id="gu"><option value="">구·군을 선택하세요</option>'+GUS.map(function(g){return '<option>'+g+'</option>';}).join('')+'</select></label>';
  h+='<button type="button" class="ghost" id="addrSearch" style="width:100%;margin:0 0 10px">🔍 도로명·지번 주소 찾기</button>';
  h+='<label class="f">아파트(건물) 이름<input class="t" id="apt" type="text" autocomplete="off" placeholder="구·군을 먼저 선택하세요" disabled></label><ul class="alist" id="alist" hidden></ul><p class="hint" id="aptHint">이름을 입력하면 목록이 나와요. 목록에 없으면 그대로 직접 적어 주세요.</p>';
  h+='<div id="pyBox" class="pybox" hidden><div id="aSz" class="asz" hidden><span>평형(전용면적) 선택 <small>(후드필터 주문 시 눌러 주세요)</small></span><div id="aSzBtns" class="chips"></div></div><label class="f">평수 (선택)<input class="t" id="pyeong" inputmode="text" placeholder="예) 34평 (위에서 평형을 누르면 자동 입력)" maxlength="20"></label><label class="f">후드 필터 가로×세로 크기 (선택)<input class="t" id="fsize" inputmode="text" placeholder="예) 가로 60 × 세로 30 (cm)" maxlength="30"></label></div>';
  h+='<div class="row" style="margin-top:12px"><label class="f">동<input class="t" id="dong" inputmode="text" placeholder="예) 101" maxlength="12"></label><label class="f">호수<input class="t" id="ho" inputmode="text" placeholder="예) 1001" maxlength="12"></label></div><p class="hint" style="margin-top:-6px">동·호가 없는 건물은 &#39;없음&#39;이라고 적어 주세요.</p></section>';
  h+='<section class="card"><h2>4. 주문자 정보</h2><label class="f">성함<input class="t" id="name" autocomplete="name" maxlength="30"></label><label class="f">전화번호<input class="t" id="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="010-0000-0000" maxlength="20"></label>';
  h+='<label class="ckl"><input type="checkbox" id="consent"><span>시공 상담·방문 일정 안내를 위한 개인정보 수집·이용에 동의합니다. <button type="button" class="lnk" id="privView">[내용 보기]</button></span></label></section>';
  h+='<div class="sumbox" id="sumbox"></div>';
  h+='<div class="err" id="err" role="alert" hidden></div>';
  h+='<button type="button" class="primary" id="toReview">입력 내용 확인하기</button><p class="hint" style="text-align:center">다음 화면에서 한 번 더 확인하고 접수합니다.</p>';
  h+='</div><div id="vReview" hidden></div><div id="vDone" hidden></div>';
  h+='<section class="card bandbox"><h2>시공 전·후 사진 보기</h2><p class="sub">토탈주방 밴드에서 실제 시공 사진을 확인해 보세요.</p><a class="bandbtn" href="'+BAND_URL+'" target="_blank" rel="noopener">📷 토탈주방 밴드 바로가기</a></section>';
  h+='<section class="card sharebox"><h2>공유하기</h2><p class="sub">앱 주소(링크)를 이웃·지인에게 보내 주세요.</p><div class="shrow"><button type="button" id="shKakao">공유하기<br><small>카카오톡·문자·SNS</small></button><button type="button" id="shCopy">링크<br>복사</button><button type="button" id="shQr">QR<br>보기</button></div>';
  h+='<div style="margin-top:10px"><button type="button" class="ghost" id="btnInstall" hidden>홈 화면에 추가 (앱처럼 설치)</button></div>';
  h+='<details class="howto"><summary>홈 화면에 추가하는 방법 (안드로이드 / 아이폰)</summary><p><b>안드로이드</b>: Chrome으로 열고 오른쪽 위 ⋮ 메뉴 → &#39;홈 화면에 추가&#39; 또는 &#39;앱 설치&#39;를 누르세요.</p><p><b>아이폰</b>: Safari로 열고 아래 공유 버튼(□↑) → &#39;홈 화면에 추가&#39;를 누르세요. 카카오톡 안에서 열었다면 먼저 Safari로 열어 주세요.</p></details></section>';
  var B=CF.BUSINESS||{};
  var biz=[B.name&&('상호 '+B.name),B.rep&&('대표 '+B.rep),B.no&&('사업자등록번호 '+B.no),B.addr&&('주소 '+B.addr)].filter(Boolean);
  h+='<div class="foot">'+(biz.length?esc(biz.join(' · '))+'<br>':'')+'<button type="button" id="admBtn"'+(admVisible()?'':' hidden')+'>관리자</button></div>';
  root.innerHTML=h;
  $('#demoBar').hidden=!DEMO;
  renderDates();renderEx();renderAllSlots();updSummary();initBar();
}

/* ===== 예시 사진 ===== */
function renderEx(){
  $$('.ex').forEach(function(e){
    var k=e.getAttribute('data-key'),u=SET.ex[k],b=$('.exb',e);
    if(u){b.innerHTML='<img alt="예시 사진" src="'+esc(u)+'" data-big="'+esc(u)+'">';}else{b.textContent='예시 사진 준비 중';}
  });
}

/* ===== 날짜 ===== */
function renderDates(){
  var now=new Date(),h='';
  h+='<button type="button" class="wide'+(S.date==='날짜 협의'?' on':'')+'" data-date="날짜 협의">날짜 협의 (전화)</button>';
  for(var i=1;i<=S.dateN;i++){
    var d=new Date(now.getFullYear(),now.getMonth(),now.getDate()+i),w=d.getDay();
    var v=d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)+' ('+WD[w]+')';
    if(w===0){h+='<button type="button" class="sun off" disabled><b>'+(d.getMonth()+1)+'/'+d.getDate()+'</b><small>'+WD[0]+'</small></button>';continue;}
    h+='<button type="button" class="'+(S.date===v?'on':'')+'" data-date="'+v+'"><b>'+(d.getMonth()+1)+'/'+d.getDate()+'</b><small>'+(i===1?'내일':WD[w])+'</small></button>';
  }
  $('#dates').innerHTML=h;
  $('#moreD').hidden=S.dateN>=42;
}

/* ===== 사진 ===== */
function shrink(file,max,q){
  return new Promise(function(res){
    var img=new Image(),u=URL.createObjectURL(file);
    img.onload=function(){
      var s=Math.min(1,max/Math.max(img.width,img.height)),c=document.createElement('canvas');
      c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);
      c.toBlob(function(b){res(b||file);},'image/jpeg',q||.8);
    };
    img.onerror=function(){URL.revokeObjectURL(u);res(file);};
    img.src=u;
  });
}
function slotBody(it,i){
  var p=(S.photos[it.id]||[])[i];
  if(p)return '<div class="thumb"><img alt="첨부 사진" src="'+p.url+'" data-big="'+p.url+'"><div class="tb"><label class="mini" style="text-align:center;margin:0">다시 찍기/교체<input type="file" accept="image/*" style="display:none" data-s="'+it.id+'.'+i+'"></label><button type="button" class="mini del" data-sdel="'+it.id+'.'+i+'">삭제</button></div></div>';
  var dis=(it.sticker===i&&S.noSticker);
  return dis?'<p class="hint" style="margin:0">스티커 없음으로 접수합니다.</p>':'<div class="sbtns"><label>촬영<input type="file" accept="image/*" capture="environment" data-s="'+it.id+'.'+i+'"></label><label>앨범에서 선택<input type="file" accept="image/*" data-s="'+it.id+'.'+i+'"></label></div>';
}
function renderSlot(id,i){
  var it=BYID[id],el=$('.slot[data-item="'+id+'"][data-i="'+i+'"] .sl-body');if(el)el.innerHTML=slotBody(it,i);
  var box=$('.slot[data-item="'+id+'"][data-i="'+i+'"]');if(box)box.classList.remove('bad');
}
function renderMulti(id){
  var box=$('.slot[data-item="'+id+'"][data-multi]');if(!box)return;
  var arr=S.photos[id]||[];
  $('.mth',box).innerHTML=arr.map(function(p,k){return '<div class="th"><img alt="첨부 사진 '+(k+1)+'" src="'+p.url+'" data-big="'+p.url+'"><button type="button" data-mdel="'+id+'.'+k+'" aria-label="삭제">×</button></div>';}).join('');
  $$('.sbtns label',box).forEach(function(l){l.style.opacity=arr.length>=MULTI_MAX?.4:1;});
  box.classList.remove('bad');
}
function renderAllSlots(){ITEMS.forEach(function(it){if(it.slots)it.slots.forEach(function(t,i){renderSlot(it.id,i);});if(it.multi)renderMulti(it.id);});}

/* ===== 금액 ===== */
function calc(){
  var lines=[],tot=0,tel=[];
  ITEMS.forEach(function(it){
    if(!S.sel[it.id])return;
    if(it.price){lines.push([it.name+' (앱 가격)',it.price.ap]);tot+=it.price.ap;}
    else if(it.unit){var q=S.qty[it.id]||0,a=q*it.unit.p;if(q>0){lines.push([it.name+(it.tag?' ('+it.tag+')':'')+' '+won(it.unit.p)+' × '+q+it.unit.u,a]);tot+=a;}
      if(it.xl){var x=S.qty[it.id+'_xl']||0;if(x>0){lines.push([it.name+' 특대 '+won(it.xl)+' × '+x+it.unit.u,x*it.xl]);tot+=x*it.xl;}}}
    else tel.push(it.name);
  });
  return {lines:lines,tot:tot,tel:tel};
}
function updSummary(){
  var c=calc(),b=$('#sumbox');
  if(!b)return;
  var h='<div style="font-size:15px;font-weight:800;margin-bottom:6px">예상 금액</div>';
  if(!Object.keys(S.sel).some(function(k){return S.sel[k];})){b.innerHTML=h+'<div class="sl"><span>항목을 선택하면 금액이 계산돼요.</span></div>';updBar();return;}
  c.lines.forEach(function(l){h+='<div class="sl"><span>'+esc(l[0])+'</span><b>'+won(l[1])+'</b></div>';});
  c.tel.forEach(function(n){h+='<div class="sl"><span>'+esc(n)+'</span><b>전화상담</b></div>';});
  h+='<div class="sl tot"><span>합계</span><b>'+won(c.tot)+(c.tel.length?' + 상담 항목':'')+'</b></div>';
  h+='<p class="sn">※ 표시 금액은 기본 기준이며 현장 상황(추가 부품·철거·연결 등)에 따라 추가금이 발생할 수 있습니다. 최종 금액은 사진 확인 후 안내해 드립니다.</p>';
  b.innerHTML=h;
  ITEMS.forEach(function(it){if(it.unit){var s=$('#sub-'+it.id);if(s)s.textContent='소계 '+won((S.qty[it.id]||0)*it.unit.p+(it.xl?(S.qty[it.id+'_xl']||0)*it.xl:0));}});
  updBar();
}

/* ===== 하단 고정 예상 금액 바 ===== */
var FB={inView:false,typing:false,io:null};
function updBar(){
  var bar=$('#fbar');if(!bar)return;
  var n=Object.keys(S.sel).filter(function(k){return S.sel[k];}).length;
  var vf=$('#vForm');
  var show=n>0&&vf&&!vf.hidden&&!FB.inView&&!FB.typing;
  if(n>0){
    var c=calc(),t;
    if(c.tot>0)t='선택 '+n+'건 · 예상 합계 '+won(c.tot)+(c.tel.length?' + 상담 항목':'');
    else t='선택 '+n+'건 · 상담 항목';
    $('#fbTxt').textContent=t;
  }
  bar.hidden=!show;
  document.body.classList.toggle('hasbar',show);
}
function initBar(){
  var sb=$('#sumbox'),bar=$('#fbar');
  if(!sb||!bar)return;
  if(FB.io)FB.io.disconnect();
  if('IntersectionObserver' in window){
    FB.io=new IntersectionObserver(function(es){FB.inView=es[es.length-1].isIntersecting;updBar();},{threshold:0.15});
    FB.io.observe(sb);
  }
  if(!bar.__init){
    bar.__init=true;
    var go=function(){var b=$('#sumbox');if(b)b.scrollIntoView({behavior:'smooth',block:'center'});};
    bar.addEventListener('click',go);
    bar.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});
    document.addEventListener('focusin',function(e){var t=e.target;if(t&&/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&t.type!=='checkbox'&&t.type!=='radio'){FB.typing=true;updBar();}});
    document.addEventListener('focusout',function(){setTimeout(function(){var a=document.activeElement;FB.typing=!!(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)&&a.type!=='checkbox'&&a.type!=='radio');updBar();},150);});
  }
  updBar();
}

/* ===== 이벤트 ===== */
function toggleItem(id){
  S.sel[id]=!S.sel[id];$$('.item.bad').forEach(function(x){x.classList.remove('bad');});
  var box=$('#i-'+id);box.classList.toggle('on',!!S.sel[id]);
  $('#p-'+id).hidden=!S.sel[id];
  $('.ihead',box).setAttribute('aria-expanded',S.sel[id]?'true':'false');
  $('.ck',box).textContent=S.sel[id]?'✓':'';
  updSummary();renderSz();
}
root.addEventListener('click',function(e){
  var t=e.target;
  var g=t.closest&&t.closest('[data-tog]');if(g){toggleItem(g.getAttribute('data-tog'));return;}
  var d=t.closest&&t.closest('[data-date]');if(d){S.date=d.getAttribute('data-date');renderDates();$('#dates').classList.remove('bad');return;}
  var ch=t.closest&&t.closest('[data-area]');if(ch){var ar=+ch.getAttribute('data-area');S.area=ar;S.pyeong=toPy(ar)+'평';var pi=$('#pyeong');if(pi)pi.value=S.pyeong;renderSz();return;}
  if(t.id==='moreD'){S.dateN=Math.min(42,S.dateN+14);renderDates();return;}
  var q=t.closest&&t.closest('[data-q]');if(q){var id=q.getAttribute('data-q'),mn=/_xl$/.test(id)?0:1,n=(S.qty[id]||0)+(+q.getAttribute('data-d'));S.qty[id]=Math.max(mn,Math.min(99,n));$('[data-qi="'+id+'"]').value=S.qty[id];updSummary();return;}
  var sd=t.closest&&t.closest('[data-sdel]');if(sd){var p=sd.getAttribute('data-sdel').split('.');var a=S.photos[p[0]]||[];if(a[+p[1]])URL.revokeObjectURL(a[+p[1]].url);a[+p[1]]=null;S.photos[p[0]]=a;renderSlot(p[0],+p[1]);return;}
  var md=t.closest&&t.closest('[data-mdel]');if(md){var m=md.getAttribute('data-mdel').split('.');var arr=S.photos[m[0]]||[];URL.revokeObjectURL(arr[+m[1]].url);arr.splice(+m[1],1);renderMulti(m[0]);return;}
  var big=t.getAttribute&&t.getAttribute('data-big');if(big){var lb=$('#lb');$('img',lb).src=big;lb.hidden=false;return;}
  if(t.id==='toReview'){toReview();return;}
  if(t.id==='privView'){showPriv();return;}
  if(t.id==='admBtn'){openAdmin();return;}
  if(t.id==='shKakao'){doShare();return;}
  if(t.closest&&t.closest('#smsOrder')){openSmsOrder(false);return;}
  if(t.id==='shCopy'){copyLink();return;}
  if(t.id==='shQr'){var lb=$('#lb');$('img',lb).src='./qr-card.png';lb.hidden=false;return;}
  if(t.id==='btnInstall'){doInstall();return;}
  if(t.id==='pendBtn'){flushQueue().then(function(n){if(n===0)toast('전송했어요.');});return;}
});
root.addEventListener('change',function(e){
  var t=e.target;
  if(t.getAttribute('data-s')){var p=t.getAttribute('data-s').split('.');var f=t.files&&t.files[0];t.value='';if(!f)return;shrink(f,1280,.8).then(function(b){var a=S.photos[p[0]]||[];if(a[+p[1]])URL.revokeObjectURL(a[+p[1]].url);a[+p[1]]={file:b,url:URL.createObjectURL(b)};S.photos[p[0]]=a;renderSlot(p[0],+p[1]);});return;}
  if(t.getAttribute('data-m')){var id=t.getAttribute('data-m'),fs=Array.prototype.slice.call(t.files||[]);t.value='';var arr=S.photos[id]||[];var room=MULTI_MAX-arr.length;if(!fs.length)return;if(fs.length>room){toast('사진은 최대 '+MULTI_MAX+'장까지예요.');fs=fs.slice(0,room);}Promise.all(fs.map(function(f){return shrink(f,1280,.8);})).then(function(bs){bs.forEach(function(b){arr.push({file:b,url:URL.createObjectURL(b)});});S.photos[id]=arr;renderMulti(id);});return;}
  if(t.name&&t.name.indexOf('o_')===0){var m=t.name.split('_');S.opt[m[1]]=S.opt[m[1]]||{};S.opt[m[1]][m[2]]=t.value;var ob=t.closest('.opt');if(ob)$('.seg',ob).classList.remove('bad');return;}
  if(t.name==='time'){S.time=t.value;$('#timeBox .seg').classList.remove('bad');return;}
  if(t.id==='noSticker'){S.noSticker=t.checked;renderSlot('hood',2);return;}
  if(t.id==='consent'){S.consent=t.checked;return;}
  if(t.id==='gu'){S.gu=t.value;var a=$('#apt');a.disabled=!t.value;a.placeholder=t.value?'예) 래미안, 푸르지오':'구·군을 먼저 선택하세요';S.apt='';a.value='';S.aptSel=null;S.area=null;renderSz();$('#alist').hidden=true;if(t.value)loadApt();t.classList.remove('bad');return;}
});
root.addEventListener('input',function(e){
  var t=e.target;
  if(t.getAttribute('data-qi')){var id=t.getAttribute('data-qi'),n=parseInt(t.value,10),mn=/_xl$/.test(id)?0:1;if(n>=mn)S.qty[id]=Math.min(99,n);updSummary();return;}
  if(t.getAttribute('data-memo')){S.memo[t.getAttribute('data-memo')]=t.value;t.classList.remove('bad');return;}
  if(t.id==='apt'){S.apt=t.value;if(S.aptSel&&S.aptSel[1].trim()!==S.apt.trim()){S.aptSel=null;S.area=null;renderSz();}showApt();t.classList.remove('bad');return;}
  if(['dong','ho','name','phone','pyeong','fsize'].indexOf(t.id)>=0){S[t.id]=t.value;t.classList.remove('bad');return;}
});
root.addEventListener('blur',function(e){var t=e.target;if(t&&t.getAttribute&&t.getAttribute('data-qi')){var k=t.getAttribute('data-qi'),mn=/_xl$/.test(k)?0:1,n=parseInt(t.value,10);if(!(n>=mn))n=mn;t.value=Math.min(99,n);S.qty[k]=+t.value;updSummary();}},true);

/* ===== 평형(전용면적) 선택: 후드필터를 선택했을 때만 보여 주고, 누르면 평수 칸에 자동 입력 ===== */
var P_RATE=0.75; /* 전용률 어림값: 공급면적 = 전용면적 / 0.75 */
function toPy(a){return Math.round(a/P_RATE/3.3058);}
function renderSz(){
  var z=$('#pyBox');if(!z)return;
  z.hidden=!S.sel.filter;
  var wrap=$('#aSz'),box=$('#aSzBtns');box.innerHTML='';
  var arr=(S.aptSel&&S.aptSel[3]||[]).filter(function(a){return a[1]>0;});
  wrap.hidden=!(S.sel.filter&&arr.length);
  arr.forEach(function(a){
    var b=document.createElement('button');b.type='button';b.className='chip'+(S.area===a[0]?' on':'');
    b.setAttribute('data-area',a[0]);b.textContent='전용 '+a[0]+'㎡ · 약 '+toPy(a[0])+'평';
    box.appendChild(b);
  });
}

/* ===== 아파트 목록 ===== */
var APT=null,aptLoading=false;
function loadApt(){
  if(APT||aptLoading)return;aptLoading=true;
  fetch('apt.json').then(function(r){return r.json();}).then(function(d){APT=d;showApt();}).catch(function(){aptLoading=false;$('#aptHint').textContent='목록을 불러오지 못했어요. 아파트 이름을 직접 적어 주세요.';});
}
function showApt(){
  var ul=$('#alist');if(!APT||!S.gu){ul.hidden=true;return;}
  var q=S.apt.replace(/\s+/g,'').toLowerCase().replace(/^이편한/,'e편한').replace(/^e-/,'e');if(!q){ul.hidden=true;return;}
  var r=[];for(var k=0;k<APT.length&&r.length<60;k++){var t=APT[k];if(t[0]!==S.gu)continue;if(t[1].replace(/\s+/g,'').toLowerCase().replace(/^e-/,'e').indexOf(q)<0)continue;r.push(t);}
  if(!r.length||(r.length===1&&r[0][1].trim()===S.apt.trim())){ul.hidden=true;return;}
  ul.innerHTML=r.map(function(t,i){return '<li data-pick="'+i+'">'+esc(t[1].trim())+' <small>· '+esc(t[2])+'</small></li>';}).join('');
  ul._r=r;ul.hidden=false;
}
$('#app').addEventListener('click',function(e){
  var li=e.target.closest&&e.target.closest('li[data-pick]');if(!li)return;
  var ul=$('#alist'),t=ul._r[+li.getAttribute('data-pick')];S.apt=t[1].trim();$('#apt').value=S.apt;ul.hidden=true;S.aptSel=t;S.area=null;renderSz();
});


/* ===== 주소 검색(카카오 우편번호): 주택·원룸·목록에 없는 건물용 ===== */
function openAddrSearch(){
  function go(){
    modal('<h3>주소 검색</h3><p>도로명·지번·건물 이름으로 찾아 눌러 주세요. (울산만 가능)</p><div id="pcWrap" style="height:420px"></div><button type="button" class="ghost" id="mClose" style="width:100%;margin-top:8px">닫기</button>');
    new daum.Postcode({width:'100%',height:'100%',oncomplete:function(d){
      if((d.sido||'').indexOf('울산')<0){toast('울산 주소만 접수할 수 있어요.');return;}
      var gu=d.sigungu||'';if(GUS.indexOf(gu)<0){toast('구·군을 직접 선택해 주세요.');$('#modal').hidden=true;return;}
      var sel=$('#gu');sel.value=gu;S.gu=gu;var a=$('#apt');a.disabled=false;a.placeholder='예) 래미안, 푸르지오';
      var nm=d.buildingName?d.buildingName:(d.roadAddress||d.jibunAddress||'').replace(/^울산광역시\s*\S+\s*/,'');
      S.apt=nm;a.value=nm;S.aptSel=null;S.area=null;renderSz();$('#alist').hidden=true;
      sel.classList.remove('bad');a.classList.remove('bad');$('#modal').hidden=true;toast('주소가 입력됐어요. 동·호수를 적어 주세요.');
    }}).embed($('#pcWrap'));
  }
  if(window.daum&&window.daum.Postcode){go();return;}
  var sc=document.createElement('script');sc.src='https://t1.daumcdn.net/mapjsapi/bundle/postcode/prod/postcode.v2.js';
  sc.onload=go;sc.onerror=function(){toast('주소 검색을 불러오지 못했어요. 직접 적어 주세요.');};document.head.appendChild(sc);
}
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('#addrSearch');if(b){e.preventDefault();openAddrSearch();}});

/* ===== 검증·확인·접수 ===== */
function dongHo(v,suf){v=String(v||'').trim();return /^\d+$/.test(v)?v+suf:v;}
function addrText(){return '울산광역시 '+S.gu+' '+S.apt.trim()+' '+dongHo(S.dong,'동')+' '+dongHo(S.ho,'호');}
function validate(){
  var miss=[],first=null;
  function bad(el,msg){if(el){el.classList.add('bad');if(!first)first=el;}if(miss.indexOf(msg)<0)miss.push(msg);}
  var any=ITEMS.some(function(it){return S.sel[it.id];});
  if(!any)bad($('#i-drain'),'시공·접수 항목');
  ITEMS.forEach(function(it){
    if(!S.sel[it.id])return;
    var ph=S.photos[it.id]||[];
    if(it.slots)it.slots.forEach(function(t,i){
      if(it.slotOpt||(it.sticker===i&&S.noSticker))return;
      if(!ph[i])bad($('.slot[data-item="'+it.id+'"][data-i="'+i+'"]'),it.name+' 사진');
    });
    if(it.multi&&!it.photoOpt&&!ph.length)bad($('.slot[data-item="'+it.id+'"][data-multi]'),it.name+' 사진');
    if(it.xl&&(S.qty[it.id]||0)+(S.qty[it.id+'_xl']||0)<1)bad($('[data-qi="'+it.id+'"]'),it.name+' 수량');
    (it.opts||[]).forEach(function(o){if(!(S.opt[it.id]&&S.opt[it.id][o.id])){var ob=$('.opt[data-opt="'+it.id+'.'+o.id+'"] .seg');bad(ob,it.name+' · '+o.l);}});
    if(it.memo&&it.memo.req&&!(S.memo[it.id]||'').trim())bad($('[data-memo="'+it.id+'"]'),it.name+' 내용');
  });
  if(!S.date)bad($('#dates'),'방문 희망일');
  if(!S.time)bad($('#timeBox .seg'),'방문 시간대');
  if(!S.gu)bad($('#gu'),'지역(구·군)');
  if(!S.apt.trim())bad($('#apt'),'아파트(건물) 이름');
  if(!S.dong.trim())bad($('#dong'),'동');
  if(!S.ho.trim())bad($('#ho'),'호수');
  if(!S.name.trim())bad($('#name'),'성함');
  var ph=S.phone.replace(/\D/g,'');
  if(ph.length<9)bad($('#phone'),'전화번호(숫자를 확인해 주세요)');
  if(!S.consent)miss.push('개인정보 수집·이용 동의');
  return {miss:miss,first:first};
}
function showErr(msg){var e=$('#err');e.hidden=!msg;e.innerHTML=msg||'';}
function toReview(){
  var v=validate();
  if(v.miss.length){showErr('아래 내용을 확인해 주세요.<br>· '+v.miss.map(esc).join('<br>· '));(v.first||$('#err')).scrollIntoView({behavior:'smooth',block:'center'});return;}
  showErr('');
  var c=calc(),h='<section class="card rv"><h2>입력 내용을 확인해 주세요</h2><p class="sub">맞으면 아래 [접수하기]를 눌러 주세요.</p>';
  ITEMS.forEach(function(it){
    if(!S.sel[it.id])return;
    var det=[];(it.opts||[]).forEach(function(o){det.push(o.l+': '+S.opt[it.id][o.id]);});
    if(it.unit){if((S.qty[it.id]||0)>0)det.push((it.xl?'일반 ':'')+'수량 '+S.qty[it.id]+it.unit.u+' · '+won(S.qty[it.id]*it.unit.p)+(it.tag?' ('+it.tag+')':''));if(it.xl&&(S.qty[it.id+'_xl']||0)>0)det.push('특대 수량 '+S.qty[it.id+'_xl']+it.unit.u+' · '+won(S.qty[it.id+'_xl']*it.xl));}
    if(it.price)det.push('앱 가격 '+won(it.price.ap));
    if(it.ask)det.push('가격: 문의(전화상담)');
    if(it.tel)det.push('가격: 전화상담');
    if(it.consult)det.push('가격: 현장 확인 후 안내');
    if(it.sticker!=null&&S.noSticker)det.push('제품 코드 스티커: 없음/확인 어려움');
    if(it.id==='filter'){if(S.pyeong.trim())det.push('평수: '+S.pyeong.trim());if(S.fsize.trim())det.push('필터 크기: '+S.fsize.trim());}
    if(S.memo[it.id])det.push('내용: '+S.memo[it.id].trim());
    var th=(S.photos[it.id]||[]).filter(Boolean).map(function(p){return '<img alt="첨부 사진" src="'+p.url+'">';}).join('');
    h+='<div class="rit"><h3>'+esc(it.name)+(it.tag?' <span class="tag">'+esc(it.tag)+'</span>':'')+'</h3><div style="font-size:14px;white-space:pre-wrap">'+esc(det.join('\n'))+'</div>'+(th?'<div class="rph">'+th+'</div>':'')+'</div>';
  });
  h+='<dl><dt>방문 희망</dt><dd>'+esc(S.date+' · '+S.time)+'</dd><dt>시공 주소</dt><dd>'+esc(addrText())+'</dd><dt>주문자</dt><dd>'+esc(S.name.trim()+' · '+S.phone.trim())+'</dd></dl></section>';
  h+='<div class="sumbox"><div style="font-size:15px;font-weight:800;margin-bottom:6px">예상 금액</div>';
  c.lines.forEach(function(l){h+='<div class="sl"><span>'+esc(l[0])+'</span><b>'+won(l[1])+'</b></div>';});
  c.tel.forEach(function(n){h+='<div class="sl"><span>'+esc(n)+'</span><b>전화상담</b></div>';});
  h+='<div class="sl tot"><span>합계</span><b>'+won(c.tot)+(c.tel.length?' + 상담 항목':'')+'</b></div><p class="sn">※ 현장 상황에 따라 추가금이 발생할 수 있으며, 최종 금액은 사진 확인 후 안내해 드립니다.</p></div>';
  h+='<p class="redt" style="text-align:center;margin:12px 0">모든 시공 금액은 제품 설치·철거·출장비 포함입니다.</p>';
  h+='<div class="err" id="err2" hidden></div><div class="smswarn">⚠ 접수하기를 누르면 문자 앱이 열려요.<br>반드시 <b>[전송]</b>까지 눌러 주세요!</div><button type="button" class="primary" id="goSend">접수하기 + 문자 보내기</button><div style="height:10px"></div><button type="button" class="ghost" id="backEdit">← 수정하기</button>';
  $('#vReview').innerHTML=h;$('#vForm').hidden=true;$('#vReview').hidden=false;window.scrollTo(0,0);updBar();
}
document.addEventListener('click',function(e){
  var t=e.target;
  if(t.id==='backEdit'){$('#vReview').hidden=true;$('#vForm').hidden=false;window.scrollTo(0,0);updBar();}
  if(t.id==='goSend')send(t);
  if(t.id==='again'){if(window.__smsSent||!phoneNow()){location.reload();}else{modal('<h3 style="color:#c62828">문자를 아직 안 보내셨어요</h3><p style="font-size:16px;font-weight:800;color:#c62828">문자 주문을 전송해야 주문이 확실히 전달돼요.</p><button type="button" class="primary smsbtn" id="smsAgain">문자 주문 보내기</button><div style="height:10px"></div><button type="button" class="ghost" id="newGo">그래도 새로 접수하기</button>');}}
  if(t.id==='smsAgain'){closeModal();openSmsOrder(false);}
  if(t.id==='newGo'){location.reload();}
  if(t.id==='smsYes'){window.__smsWait=false;window.__smsSent=true;closeModal();toast('전송 확인했어요. 감사합니다!');}
  if(t.id==='smsNo'){window.__smsWait=false;closeModal();openSmsOrder(false);}
});
function send(btn){
  var c=calc(),items=[],photos=[];
  ITEMS.forEach(function(it){
    if(!S.sel[it.id])return;
    var o=[];(it.opts||[]).forEach(function(x){o.push(x.l+': '+S.opt[it.id][x.id]);});
    if(it.unit){if((S.qty[it.id]||0)>0)o.push((it.xl?'일반 ':'')+'수량:'+S.qty[it.id]+it.unit.u);if(it.xl&&(S.qty[it.id+'_xl']||0)>0)o.push('특대 수량:'+S.qty[it.id+'_xl']+it.unit.u);}
    if(it.sticker!=null&&S.noSticker)o.push('스티커:없음');
    if(it.id==='filter'){if(S.pyeong.trim())o.push('평수:'+S.pyeong.trim());if(S.fsize.trim())o.push('필터 크기:'+S.fsize.trim());}
    if(S.memo[it.id])o.push('내용:'+S.memo[it.id].trim());
    items.push(it.name+(it.tag?'('+it.tag+')':'')+(o.length?' ['+o.join(' / ')+']':''));
    (S.photos[it.id]||[]).forEach(function(p,i){if(p)photos.push({key:it.id+'_'+i,label:it.name+' '+(i+1)+(it.slots&&it.slots[i]?' '+it.slots[i]:''),file:p.file});});
  });
  var fields={name:S.name.trim(),phone:S.phone.trim(),address:addrText(),gu:S.gu,aptName:S.apt.trim(),bldg:dongHo(S.dong,'동'),ho:dongHo(S.ho,'호'),
    visitDate:S.date,visitTime:S.time,itemLabel:items.join('\n'),estimatedTotal:c.tot,telItems:c.tel.join(', '),consent:'동의'};
  btn.disabled=true;btn.textContent='접수 중...';
  submitOrder({fields:fields,photos:photos}).then(function(r){done(r,false,c);}).catch(function(r){
    if(r&&r.queued){done(r,true,c);}else{btn.disabled=false;btn.textContent='접수하기 + 문자 보내기';var e=$('#err2');e.hidden=false;e.textContent='접수 중 문제가 생겼어요. 다시 눌러 주세요.';}
  });
}
function smsOrderText(no){
  var names=[];ITEMS.forEach(function(it){if(S.sel[it.id])names.push(it.name);});
  var t='[토탈주방] '+(no?no+' ':'')+S.name.trim()+' '+S.phone.trim()+' / '+names.join(',')+' / '+S.date+' '+S.time+' 앱접수';
  return t;
}

/* ===== 문자 주문: 접수와 함께 자동으로 열기 + 전송 확인 ===== */
function openSmsOrder(auto){
  var p=phoneNow();if(!p){if(!auto)toast('문의전화 번호가 아직 설정되지 않았어요.');return;}
  var no=(window.__lastNo||'');var ios=/iPhone|iPad|iPod/i.test(navigator.userAgent);
  window.__smsWait=true;
  location.href='sms:'+p.replace(/[^0-9+]/g,'')+(ios?'&':'?')+'body='+encodeURIComponent(smsOrderText(no));
}
document.addEventListener('visibilitychange',function(){
  if(document.hidden||!window.__smsWait)return;
  modal('<h3 style="color:#c62828">문자를 전송하셨나요?</h3><p style="font-size:16px;font-weight:800;color:#c62828">전송 버튼을 누르지 않았다면 사장님께 문자가 가지 않았어요.</p><button type="button" class="primary" id="smsYes">네, 전송했어요</button><div style="height:10px"></div><button type="button" class="primary smsbtn" id="smsNo">아니요, 다시 보낼게요</button>');
});
function done(r,queued,c){
  var no=(r&&(r.no||r.id))||'';window.__lastNo=no;
  var h='<section class="card donehead"><h2>'+(queued?'접수를 저장했어요':'접수가 완료되었어요')+'</h2>';
  h+='<p>'+(queued?'인터넷이 불안정해 바로 전송하지 못했어요.<br>이 폰에 안전하게 저장했고, 연결되면 자동으로 다시 보냅니다. 급하시면 전화 주세요.':'사진과 내용을 확인한 뒤 연락드릴게요.')+'</p>';
  if(no)h+='<p class="hint">접수번호 '+esc(no)+(r.demo?' (시험 모드: 실제 전송 안 됨)':'')+'</p>';
  h+='<p style="font-size:14px">방문 희망 · '+esc(S.date+' '+S.time)+'</p><p class="note" style="text-align:left">예상 금액 '+won(c.tot)+(c.tel.length?' + 상담 항목('+esc(c.tel.join(', '))+')':'')+'<br>현장 상황에 따라 추가금이 발생할 수 있으며, 최종 금액은 사진 확인 후 안내해 드립니다.</p>';
  h+='<div class="smsalert"><b>⚠ 마지막 단계예요!</b><br>아래 빨간 <b>[문자 주문 보내기]</b>를 눌러 문자 앱에서<br><b>[전송]</b>까지 꼭 눌러 주세요.<br>전송해야 사장님이 바로 확인해요.</div>';
  h+='<button type="button" class="primary smsbtn" id="smsOrder">✉ 문자 주문 보내기 (꼭 누르세요)<br><small>주문 내용이 사장님 번호로 자동 입력돼요 · 전송만 누르세요</small></button>';
  h+='<a class="primary js-call" href="#" hidden style="display:block;text-decoration:none;text-align:center;margin-top:12px">☎ 문의전화</a><div style="height:10px"></div><button type="button" class="ghost" id="again">새로 접수하기</button></section>';
  $('#vReview').hidden=true;$('#vDone').innerHTML=h;$('#vDone').hidden=false;applyPhone();window.scrollTo(0,0);
  window.__smsSent=false;if(phoneNow())setTimeout(function(){openSmsOrder(true);},600);
}

/* ===== 개인정보 안내 ===== */
function modal(html){$('#mbox').innerHTML=html;$('#modal').hidden=false;}
function closeModal(){$('#modal').hidden=true;}
$('#modal').addEventListener('click',function(e){if(e.target.id==='modal'||e.target.id==='mClose')closeModal();});
function showPriv(){
  modal('<h3>개인정보 수집·이용 안내</h3><p><b>수집 항목</b>: 성함, 전화번호, 시공 주소, 방문 희망일·시간, 현장 사진, 문의 내용</p><p><b>이용 목적</b>: 시공 상담, 견적 확인, 방문 일정 안내, 시공 및 사후 문의 응대</p><p><b>보유 기간</b>: 위 목적이 끝나면 지체 없이 파기합니다. 다만 관계 법령에서 보관을 요구하는 경우 그 기간 동안 보관합니다.</p><p>동의하지 않으셔도 되지만, 접수가 어려울 수 있습니다. 전화로도 문의하실 수 있어요.</p><button type="button" class="primary" id="mClose" style="margin-top:8px">확인</button>');
}

/* ===== 관리자 ===== */

function openAdmin(goOrders){
  var pw='';try{pw=localStorage.getItem('tku.adm')||'';}catch(e){}
  if(!pw||DEMO){window.__goOrders=!!goOrders;adminLogin();return;}
  ADMPW=pw;
  api('check').then(function(j){
    if(j&&j.ok){adminPanel();if(goOrders)ordList();}
    else{try{localStorage.removeItem('tku.adm');}catch(e){}window.__goOrders=!!goOrders;adminLogin();}
  }).catch(function(){toast('서버에 연결하지 못했어요.');});
}
if(/[?&]admin=orders/.test(location.search)){setTimeout(function(){openAdmin(true);},600);}
function adminLogin(){
  modal('<h3>관리자</h3><label class="f" style="display:block">비밀번호<input class="t" id="admPw" type="password" autocomplete="off"></label><label class="ckl" style="margin-top:8px"><input type="checkbox" id="admKeep" checked><span>이 폰에서 로그인 유지 (다음부터 비밀번호 없이 바로 열림)</span></label><div class="err" id="admErr" hidden></div><button type="button" class="primary" id="admGo">들어가기</button><div style="height:8px"></div><button type="button" class="ghost" id="mClose">닫기</button>'+(DEMO?'<p class="hint">시험 모드 비밀번호: '+esc(CF.ADMIN_DEMO_PW||'demo')+'</p>':''));
}
var ADMPW='';
function api(op,extra){
  var body={action:'admin',pw:ADMPW,op:op};for(var k in (extra||{}))body[k]=extra[k];
  return fetch(CF.ENDPOINT,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(body)}).then(function(r){return r.json();});
}
document.addEventListener('click',function(e){
  var t=e.target;
  if(t.id==='admGo'){
    var pw=$('#admPw').value;
    if(DEMO){if(pw===(CF.ADMIN_DEMO_PW||'demo')){ADMPW=pw;adminPanel();}else{$('#admErr').hidden=false;$('#admErr').textContent='비밀번호가 맞지 않아요.';}}
    else{ADMPW=pw;t.disabled=true;api('check').then(function(j){t.disabled=false;if(j&&j.ok){try{if($('#admKeep')&&$('#admKeep').checked){localStorage.setItem('tku.adm',pw);var ab=$('#admBtn');if(ab)ab.hidden=false;}}catch(e){}adminPanel();if(window.__goOrders){window.__goOrders=false;ordList();}}else{var m=(j&&j.error==='locked')?'틀린 시도가 많아 10분간 잠겼어요. 잠시 후 다시 해 주세요.':(j&&j.error==='nopw')?'서버에 관리자 비밀번호(ADMIN_PW)가 아직 설정되지 않았어요.':'비밀번호가 맞지 않아요.';$('#admErr').hidden=false;$('#admErr').textContent=m;}}).catch(function(){t.disabled=false;$('#admErr').hidden=false;$('#admErr').textContent='서버에 연결하지 못했어요.';});}
  }
  if(t.id==='admSavePhone'){
    var v=$('#admPhone').value.trim();
    if(DEMO){SET.phone=v;saveLocalSet();applyPhone();toast('문의전화를 저장했어요.');}
    else api('setPhone',{phone:v}).then(function(j){if(j&&j.ok){SET.phone=v;saveLocalSet();applyPhone();toast('문의전화를 저장했어요.');}else toast('저장하지 못했어요.');}).catch(function(){toast('서버에 연결하지 못했어요.');});
  }
  var ad=t.getAttribute&&t.getAttribute('data-exdel');
  if(ad){
    if(DEMO){delete SET.ex[ad];saveLocalSet();renderEx();adminPanel(true);}
    else api('delExample',{slot:ad}).then(function(j){if(j&&j.ok){delete SET.ex[ad];saveLocalSet();renderEx();adminPanel(true);}else toast('삭제하지 못했어요.');}).catch(function(){toast('서버에 연결하지 못했어요.');});
  }
});
document.addEventListener('change',function(e){
  var t=e.target,k=t.getAttribute&&t.getAttribute('data-exup');if(!k)return;
  var f=t.files&&t.files[0];t.value='';if(!f)return;
  shrink(f,900,.72).then(function(b){
    var r=new FileReader();r.onload=function(){
      var url=String(r.result);
      if(DEMO){SET.ex[k]=url;saveLocalSet();renderEx();adminPanel(true);toast('예시 사진을 등록했어요.');}
      else api('setExample',{slot:k,data:url.split(',')[1]}).then(function(j){if(j&&j.ok){SET.ex[k]=j.url||url;saveLocalSet();renderEx();adminPanel(true);toast('예시 사진을 등록했어요.');}else toast('등록하지 못했어요.');}).catch(function(){toast('서버에 연결하지 못했어요.');});
    };r.readAsDataURL(b);
  });
});

/* ===== 관리자: 접수 내역 보기 (사진 포함) ===== */
var ORD={list:[],statuses:['접수','상담중','방문확정','시공완료','취소']};
function ordMoney(n){return n?won(n):'상담';}
function ordList(){
  if(DEMO){toast('시험 모드에서는 접수 내역이 없어요.');return;}
  modal('<div class="adm"><h3>접수 내역</h3><p class="hint">불러오는 중…</p></div>');
  api('orders',{limit:60}).then(function(j){
    if(!j||!j.ok){modal('<div class="adm"><h3>접수 내역</h3><p class="hint">불러오지 못했어요. 서버를 새 버전으로 배포했는지 확인해 주세요.</p><button type="button" class="ghost" id="admBack">← 관리자 화면</button></div>');return;}
    ORD.list=j.orders||[];if(j.statuses)ORD.statuses=j.statuses;ordShowList();
  }).catch(function(){modal('<div class="adm"><h3>접수 내역</h3><p class="hint">서버에 연결하지 못했어요.</p><button type="button" class="ghost" id="admBack">← 관리자 화면</button></div>');});
}
function ordShowList(){
  var h='<div class="adm"><h3>접수 내역 <small>(최근 '+ORD.list.length+'건)</small></h3>';
  if(!ORD.list.length)h+='<p class="hint">아직 접수가 없어요.</p>';
  ORD.list.forEach(function(o,i){
    h+='<button type="button" class="ordc" data-ord="'+i+'"><div class="ot"><b>'+esc(o.name)+'</b><span class="st st-'+esc(o.status)+'">'+esc(o.status)+'</span></div><div class="os">'+esc(o.at)+' · 방문 '+esc(o.visit)+'</div><div class="os">'+esc(o.items.replace(/\n/g,', ').slice(0,60))+'</div></button>';
  });
  h+='<button type="button" class="ghost" id="admBack" style="margin-top:10px">← 관리자 화면</button></div>';
  modal(h);
}
function ordDetail(i){
  var o=ORD.list[i];if(!o)return;
  var h='<div class="adm"><h3>'+esc(o.name)+' <small>'+esc(o.no)+'</small></h3>';
  h+='<div class="ostat">상태 <select id="ordSt" data-ordrow="'+o.row+'">'+ORD.statuses.map(function(s){return '<option'+(s===o.status?' selected':'')+'>'+esc(s)+'</option>';}).join('')+'</select></div>';
  h+='<dl class="od"><dt>접수</dt><dd>'+esc(o.at)+'</dd><dt>방문 희망</dt><dd>'+esc(o.visit)+'</dd><dt>연락처</dt><dd>'+esc(o.phone)+'</dd><dt>주소</dt><dd>'+esc(o.address)+'</dd><dt>품목</dt><dd style="white-space:pre-wrap">'+esc(o.items)+'</dd><dt>예상금액</dt><dd>'+ordMoney(o.total)+(o.tel?' + 상담: '+esc(o.tel):'')+'</dd>'+(o.memo?'<dt>메모</dt><dd>'+esc(o.memo)+'</dd>':'')+'</dl>';
  h+='<a class="primary" href="tel:'+esc(o.phone.replace(/[^0-9+]/g,''))+'" style="display:block;text-align:center;text-decoration:none;margin-bottom:8px">☎ 고객에게 전화</a>';
  h+='<button type="button" class="ghost" data-orddel="'+o.row+'" style="color:var(--red);border-color:var(--red);margin-top:6px">🗑 이 접수 삭제 (사진 포함)</button>';
  h+='<div id="ordPh" class="ordph"><p class="hint">사진 불러오는 중…</p></div>';
  h+='<button type="button" class="ghost" id="ordBack" style="margin-top:10px">← 목록</button></div>';
  modal(h);
  if(!o.hasPhotos){$('#ordPh').innerHTML='<p class="hint">첨부된 사진이 없어요.</p>';return;}
  api('photos',{row:o.row}).then(function(j){
    var box=$('#ordPh');if(!box)return;
    if(!j||!j.ok){box.innerHTML='<p class="hint">사진을 불러오지 못했어요.</p>';return;}
    if(!j.photos.length){box.innerHTML='<p class="hint">첨부된 사진이 없어요.</p>';return;}
    box.innerHTML=j.photos.map(function(p){return '<figure><img alt="" src="data:image/jpeg;base64,'+p.data+'" data-big="1"><figcaption>'+esc(p.name)+'</figcaption></figure>';}).join('');
  }).catch(function(){var box=$('#ordPh');if(box)box.innerHTML='<p class="hint">사진을 불러오지 못했어요.</p>';});
}
document.addEventListener('click',function(e){
  var t=e.target,b=t.closest&&t.closest('[data-ord]');
  if(t.getAttribute&&t.getAttribute('data-orddel')){
    var rw=+t.getAttribute('data-orddel'),oo=ORD.list.filter(function(x){return x.row===rw;})[0];
    if(!oo)return;
    if(!confirm('['+oo.name+' · '+oo.no+'] 접수를 삭제할까요?\n시트의 줄과 저장된 사진이 모두 지워지고 되돌릴 수 없어요.'))return;
    t.disabled=true;
    api('delOrder',{row:rw,no:oo.no}).then(function(j){if(j&&j.ok){toast('삭제했어요.');ordList();}else{t.disabled=false;toast('삭제하지 못했어요.');}}).catch(function(){t.disabled=false;toast('서버에 연결하지 못했어요.');});
    return;
  }
  if(t.id==='admOrders'){ordList();return;}
  if(t.id==='admLogout'){try{localStorage.removeItem('tku.adm');}catch(e){}toast('이 폰의 로그인 유지를 껐어요. (관리자 버튼은 다음에 열 때 숨겨져요)');adminPanel();return;}
  if(t.id==='admBack'){adminPanel();return;}
  if(t.id==='ordBack'){ordShowList();return;}
  if(b){ordDetail(+b.getAttribute('data-ord'));return;}
  if(t.getAttribute&&t.getAttribute('data-big')){var lb=$('#lb');$('img',lb).src=t.src;lb.hidden=false;}
});
document.addEventListener('change',function(e){
  var t=e.target;if(t.id!=='ordSt')return;
  var row=+t.getAttribute('data-ordrow'),st=t.value;
  api('setStatus',{row:row,status:st}).then(function(j){if(j&&j.ok){ORD.list.forEach(function(o){if(o.row===row)o.status=st;});toast('상태를 바꿨어요.');}else toast('바꾸지 못했어요.');}).catch(function(){toast('서버에 연결하지 못했어요.');});
});
function adminPanel(keep){
  var h='<div class="adm"><h3>관리자 모드</h3><button type="button" class="primary" id="admOrders" style="margin-bottom:12px">📋 접수 내역 보기 (사진 포함)</button>'+(function(){try{return localStorage.getItem('tku.adm')?'<button type="button" class="ghost" id="admLogout" style="margin-bottom:12px">이 폰의 로그인 유지 끄기</button>':'';}catch(e){return '';}})()+'<label class="f" style="display:block">문의전화 번호<input class="t" id="admPhone" type="tel" inputmode="tel" value="'+esc(phoneNow())+'" placeholder="052-000-0000"></label><button type="button" class="primary" id="admSavePhone">전화번호 저장</button><p class="hint">저장하면 위쪽 [문의전화] 버튼과 번호가 바로 바뀝니다.</p><h3 style="margin-top:16px">예시 사진 등록·교체·삭제</h3>';
  ITEMS.forEach(function(it){
    if(!it.ex)return;
    h+='<div style="font-weight:800;margin-top:12px">'+esc(it.name)+'</div>';
    it.ex.forEach(function(t,i){
      var k=it.id+'_'+i,u=SET.ex[k];
      h+='<div class="ar"><div class="at">'+(i+1)+'. '+esc(t)+'</div><div class="ab">'+(u?'<img alt="" src="'+esc(u)+'">':'<div class="ph">비어 있음</div>')+'<div class="bt"><label>'+(u?'교체':'등록')+'<input type="file" accept="image/*" data-exup="'+k+'"></label>'+(u?'<button type="button" class="del" data-exdel="'+k+'">삭제</button>':'')+'</div></div></div>';
    });
  });
  h+='<button type="button" class="ghost" id="mClose" style="margin-top:14px">닫기</button></div>';
  var sc=$('#mbox').scrollTop;modal(h);if(keep)$('#mbox').scrollTop=sc;
}

/* ===== 공유 · 설치 ===== */
function shareUrl(){return location.href.split('#')[0].split('?')[0];}
function doShare(){
  var d={title:'토탈주방 울산',text:'울산 주방·욕실 설비 시공 접수',url:shareUrl()};
  if(navigator.share){navigator.share(d).catch(function(){});}else copyLink();
}
function copyLink(){
  var u=shareUrl();
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(u).then(function(){toast('링크를 복사했어요.');},function(){fallbackCopy(u);});}else fallbackCopy(u);
}
function fallbackCopy(u){var ta=document.createElement('textarea');ta.value=u;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('링크를 복사했어요.');}catch(e){toast(u);}document.body.removeChild(ta);}
var deferred=null;
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;var b=$('#btnInstall');if(b)b.hidden=false;});
function doInstall(){if(!deferred)return;deferred.prompt();deferred.userChoice.then(function(){deferred=null;var b=$('#btnInstall');if(b)b.hidden=true;});}
var tt=null;function toast(m){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(function(){t.hidden=true;},2400);}
$('#lb').addEventListener('click',function(){$('#lb').hidden=true;});

/* ===== 못 보낸 접수 ===== */
window.onQueueChange=function(n){var p=$('#pend');if(!p)return;p.hidden=!(n>0);if(n>0)$('#pendT').textContent='아직 전송하지 못한 접수가 '+n+'건 있어요.';};

/* ===== 시작 ===== */
loadLocalSet();buildForm();applyPhone();fetchSettings();
if(typeof flushQueue==='function'){flushQueue();window.addEventListener('online',function(){flushQueue();});}
if('serviceWorker' in navigator&&location.protocol.indexOf('http')===0){navigator.serviceWorker.register('sw.js').catch(function(){});}
})();
