/* 접수 전송 (누락 방지 구조)
 * 1) 보내기 전에 먼저 이 폰(IndexedDB)에 접수 내용을 저장합니다.
 * 2) 서버(구글 시트)가 "받았다(ok)"고 답해야만 저장본을 지웁니다.
 * 3) 실패하면 저장본이 남아 있어서, 앱을 열 때·인터넷이 연결될 때 자동으로 다시 보냅니다.
 * 4) 접수번호가 같으면 서버가 한 번만 기록합니다(중복 방지).
 * 주소는 config.js 의 SHOP_CONFIG.ENDPOINT 에 넣습니다. 비워 두면 시험 모드(전송 없음)입니다.
 */
var SUBMIT_CONFIG={TIMEOUT_MS:60000};
function _ep(){return ((typeof SHOP_CONFIG!=='undefined'&&SHOP_CONFIG.ENDPOINT)||'').trim();}
var _mem=[];   // IndexedDB 를 못 쓰는 환경용 임시 보관

function _db(){return new Promise(function(res,rej){
  if(!window.indexedDB)return rej();
  var r=indexedDB.open('tkus-orders',1);
  r.onupgradeneeded=function(){r.result.createObjectStore('pending',{keyPath:'id'});};
  r.onsuccess=function(){res(r.result);};r.onerror=function(){rej(r.error);};});}
function _tx(mode,fn){return _db().then(function(db){return new Promise(function(res,rej){
  var t=db.transaction('pending',mode),s=t.objectStore('pending'),q=fn(s);
  t.oncomplete=function(){res(q&&q.result);};t.onerror=function(){rej(t.error);};t.onabort=function(){rej(t.error);};});});}
function _put(rec){return _tx('readwrite',function(s){return s.put(rec);}).catch(function(){_mem=_mem.filter(function(x){return x.id!==rec.id;});_mem.push(rec);});}
function _del(id){_mem=_mem.filter(function(x){return x.id!==id;});return _tx('readwrite',function(s){return s.delete(id);}).catch(function(){});}
function _all(){return _tx('readonly',function(s){return s.getAll();}).then(function(a){return (a||[]).concat(_mem);}).catch(function(){return _mem.slice();});}

function _id(){var d=new Date(),p=function(n){return ('0'+n).slice(-2);};
  return 'TK-'+String(d.getFullYear()).slice(2)+p(d.getMonth()+1)+p(d.getDate())+'-'+p(d.getHours())+p(d.getMinutes())+'-'+Math.random().toString(36).slice(2,6).toUpperCase();}
function _b64(blob){return new Promise(function(res,rej){var r=new FileReader();r.onload=function(){res(String(r.result).split(',')[1]||'');};r.onerror=rej;r.readAsDataURL(blob);});}

function _send(rec){
  return Promise.all(rec.photos.map(function(p){return _b64(p.file).then(function(d){return {label:p.label,data:d};});})).then(function(ph){
    var ctl=new AbortController(),t=setTimeout(function(){ctl.abort();},SUBMIT_CONFIG.TIMEOUT_MS);
    return fetch(_ep(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({id:rec.id,fields:rec.fields,photos:ph}),signal:ctl.signal})
      .then(function(r){clearTimeout(t);if(!r.ok)throw new Error('HTTP '+r.status);return r.json();})
      .then(function(j){if(!j||j.ok!==true)throw new Error('서버 응답 오류');return j;});
  });
}

/* payload: {fields:{...}, photos:[{key,label,file}]}  → 성공: {ok,id} / 실패: {queued:true,id} 를 reject */
function submitOrder(payload){
  if(!_ep()){
    console.log('[시험 모드] 전송 데이터',payload);
    return new Promise(function(res){setTimeout(function(){res({ok:true,demo:true,id:'DEMO-'+Date.now().toString(36).toUpperCase()});},700);});
  }
  var rec={id:_id(),ts:Date.now(),fields:payload.fields,photos:payload.photos.map(function(p){return {key:p.key,label:p.label,file:p.file};})};
  return _put(rec).then(function(){return _send(rec);}).then(function(j){_del(rec.id);_notify();return {ok:true,id:rec.id,no:(j&&j.no)||''};})
    .catch(function(){_notify();return Promise.reject({queued:true,id:rec.id});});
}

/* 못 보낸 접수 다시 보내기 → 남은 건수를 돌려줌 */
var _flushing=null;
function flushQueue(){
  if(!_ep())return Promise.resolve(0);
  if(_flushing)return _flushing;
  _flushing=_all().then(function(list){
    return list.reduce(function(p,rec){return p.then(function(){return _send(rec).then(function(){return _del(rec.id);}).catch(function(){});});},Promise.resolve());
  }).then(function(){return _all();}).then(function(l){_flushing=null;_notify(l.length);return l.length;}).catch(function(){_flushing=null;return -1;});
  return _flushing;
}
function pendingCount(){return _all().then(function(l){return l.length;});}
function _notify(n){var f=function(c){if(typeof window.onQueueChange==='function')window.onQueueChange(c);};
  if(typeof n==='number')f(n);else pendingCount().then(f);}
