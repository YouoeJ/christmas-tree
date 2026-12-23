(async function () {
  'use strict';
  let part = location.hash.slice(1);
  if (!part) return;
  try { history.replaceState(null, '', location.pathname); } catch {}
  if (!/^[A-Za-z0-9_-]{43}$/.test(part)) return;
  const message = document.getElementById('msg');
  const retry = document.querySelector('button');
  if (!window.crypto || !crypto.subtle) {
    message.textContent = '请用手机相机重新扫码，在系统浏览器中打开';
    return;
  }
  const raw = Uint8Array.from(atob(part.replace(/-/g,'+').replace(/_/g,'/')+'='), ch=>ch.charCodeAt(0));
  part = '';
  const key = await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['decrypt']);
  raw.fill(0);
  async function openCard() {
    retry.hidden = true;
    message.textContent = '正在收集星光…';
    let data;
    try {
      const res = await fetch('./card.bin',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
      if (!res.ok) throw new Error();
      data = new Uint8Array(await res.arrayBuffer());
    } catch {
      message.textContent = '连接中断了，请检查网络后重试';
      retry.hidden = false;
      return;
    }
    try {
      const page = await crypto.subtle.decrypt({name:'AES-GCM',iv:data.subarray(0,12)},key,data.subarray(12));
      const view = document.createElement('iframe');
      view.title = '冬日星光';
      view.allow = 'autoplay; fullscreen';
      view.allowFullscreen = true;
      const url = URL.createObjectURL(new Blob([page], {type:'text/html;charset=utf-8'}));
      view.onload = () => URL.revokeObjectURL(url);
      view.src = url;
      document.body.replaceChildren(view);
    } catch {
      message.textContent = '未能打开，请重新扫描原海报上的二维码';
    }
  }
  retry.onclick = openCard;
  await openCard();
})();
