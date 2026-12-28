/* 學習紀錄：各單元共用。用法：在單元網頁最後加 <script src="../record.js" data-unit="81-4-3"></script>
   只存在使用者的瀏覽器（localStorage），不會上傳。頁面需有 #qs 練習區，題目 id 為 q關-題。 */
{
const unit=document.currentScript.dataset.unit,KEY='rec-'+unit,$=i=>document.getElementById(i);
let log=[],full=false;try{log=JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){}
const start={};                                                   // 每題開始作答的時間
const now=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`};
const name=id=>{const[a,b]=id.slice(1).split('-');return `第 ${+a+1} 關第 ${+b+1} 題`};
const add=e=>{log.push({t:now(),...e});try{localStorage.setItem(KEY,JSON.stringify(log));full=false}catch(x){full=true}draw()};

/* 依紀錄整理每題結果；清除作答後算新的一輪 */
const sum=()=>{let round=1;const R={};
  for(const e of log){if(e.do=='reset'){round++;continue}if(!e.q)continue;
    const r=R[round+'/'+e.q]??={round,q:e.q,first:null,n:0,hint:false,sol:false,ok:false};
    if(r.ok)continue;                                             // 答對之後的動作不影響判讀
    if(e.do=='hint')r.hint=true;else if(e.do=='solution')r.sol=true;
    else{r.n++;r.first??=e.ok;if(e.ok)r.ok=true}}
  return Object.values(R).map(r=>({...r,result:!r.ok?'還沒答對':r.sol?'看解答後答對':r.hint?'看提示後答對':r.n==1?'一次答對':'訂正後答對'}))};

document.querySelector('nav').insertAdjacentHTML('beforeend','<a href="#record">紀錄</a>');
$('final').insertAdjacentHTML('afterend',`<section class="band soft" id="record"><div class="in"><h2>學習紀錄</h2>
<p>網頁會自動記下每次檢查的答案、看提示和看解答。紀錄只留在這台裝置的瀏覽器，不會上傳。練習結束後按「匯出紀錄」。</p>
<div class="row"><button id="rx">匯出紀錄</button><button class="alt" id="rc">複製紀錄</button><button class="alt" id="rd">清除紀錄</button></div><p id="rm" role="status" style="margin-top:10px;font-weight:500"></p>
<div id="rt2" style="overflow-x:auto"></div></div></section>`);
const draw=()=>{const s=sum(),last=Math.max(1,...s.map(r=>r.round)),c=s.filter(r=>r.round==last),td='style="border-bottom:1px solid var(--line);padding:8px 6px;text-align:left"';
  $('rt2').innerHTML=c.length?`<p><b>${last>1?`第 ${last} 輪：`:''}做了 ${c.length} 題，一次答對 ${c.filter(r=>r.result=='一次答對').length} 題</b></p><table style="border-collapse:collapse;width:100%"><tr><th ${td}>題目</th><th ${td}>檢查次數</th><th ${td}>結果</th></tr>${c.map(r=>`<tr><td ${td}>${name(r.q)}</td><td ${td}>${r.n}</td><td ${td}>${r.result}</td></tr>`).join('')}</table>`:'<p>還沒有紀錄。</p>';
  if(full)$('rm').textContent='瀏覽器無法儲存紀錄，請不要關閉網頁，先按匯出。'};

/* 監聽在 document，會在單元網頁自己的判斷跑完後才執行，直接讀取批改結果 */
const seen=e=>{const q=e.target.closest?.('#qs .q');if(q)start[q.id]??=Date.now()};
document.addEventListener('focusin',seen);
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const q=b.closest('#qs .q');
  if(q){const a=b.dataset.a;
    if(a=='h')add({do:'hint',q:q.id});else if(a=='s')add({do:'solution',q:q.id});
    else if(a=='c'){const f=[...q.querySelectorAll('input,select')];
      add({do:'check',q:q.id,ok:f.every(x=>x.className=='g'),ans:f.map(x=>x.value),right:f.map(x=>x.className=='g'),sec:Math.round((Date.now()-(start[q.id]??Date.now()))/1000)});delete start[q.id]}
    return}
  const g=b.closest('#bg,#sgs');                                   // 找錯題、找等號：記下點了哪一句、對不對
  if(g){add({do:g.id=='bg'?'findbug':'findequal',item:+b.dataset.i+1,pick:b.textContent,ok:b.classList.contains('hit')});return}
  if(b.id=='clr'&&!b.dataset.sure)add({do:'reset'});
});

const pack=()=>{let cur=null;try{cur=JSON.parse(localStorage.getItem(unit)??(unit=='81-4-2'?localStorage.getItem('m42'):null))}catch(e){}
  const text={};document.querySelectorAll('#qs .q').forEach(q=>{if(log.some(e=>e.q==q.id))text[q.id]=(q.querySelector('.eq')||q.querySelector('p')).textContent});
  return JSON.stringify({unit,exported:now(),note:'sec 為開始作答到按檢查的秒數，含離開時間，僅供參考；current 為目前畫面上的作答，可能早於紀錄功能',summary:sum(),questions:text,events:log,current:cur},null,1)};
$('rx').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([pack()],{type:'application/json'}));a.download=`${unit}_record_${now().slice(0,16).replace(/[-:]/g,'').replace(' ','-')}.json`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);$('rm').textContent='已匯出，檔案在「下載」資料夾：'+a.download};
$('rc').onclick=async()=>{try{await navigator.clipboard.writeText(pack());$('rm').textContent='已複製，直接貼到對話裡就可以。'}catch(e){$('rm').textContent='這個瀏覽器不能複製，請改按「匯出紀錄」。'}};
$('rd').onclick=()=>{const b=$('rd');if(b.dataset.sure){log=[];try{localStorage.removeItem(KEY)}catch(e){}delete b.dataset.sure;b.textContent='清除紀錄';$('rm').textContent='紀錄已清除，畫面上的作答不受影響。';draw()}else{b.dataset.sure=1;b.textContent='再按一次確定清除'}};
draw();
}
