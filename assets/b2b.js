/* Reklamdan gelen ziyaretçi: çerez ve takip kodu yok. Adresteki reklam işaretine bakılır,
   ziyaretçinin kendi göndereceği mesaja görünür bir "Google reklamı" notu eklenir. */
(function(){
  var q=new URLSearchParams(location.search), K='kaynak', V='google-reklam';
  if(!(q.has('gclid')||q.has('gbraid')||q.has('wbraid')||q.get(K)===V)) return;
  var EN=document.documentElement.lang==='en', not=EN?'(via Google ad)':'(Google reklamından ulaştım)';
  Array.prototype.forEach.call(document.querySelectorAll('a[href]'),function(a){
    var u; try{u=new URL(a.href);}catch(e){return;}
    if(u.hostname==='wa.me'){
      a.href=u.origin+u.pathname+'?text='+encodeURIComponent((u.searchParams.get('text')||'')+' '+not);
    }else if(u.protocol==='mailto:'&&!u.search){
      a.href=u.href+'?subject='+encodeURIComponent((EN?'Wholesale enquiry ':'Toptan talep ')+not);
    }else if(u.origin===location.origin&&u.pathname!==location.pathname&&/^\/(toptan|en)\//.test(u.pathname)){
      u.searchParams.set(K,V); a.href=u.href;
    }
  });
  var s=document.querySelector('form.quote select[name=kaynak],form.quote select[name=source]');
  if(s) Array.prototype.forEach.call(s.options,function(o){if(/Google (reklamı|ad)/i.test(o.text)) s.value=o.value;});
})();

/* Teklif formu: bilgiler sunucuya gitmez; WhatsApp ya da e-posta mesajı hazırlanır. */
(function(){
  var f=document.querySelector('form.quote'); if(!f) return;
  var EN=document.documentElement.lang==='en';
  var T=EN?{req:'Please fill in your name.',mail:'Please add your email address so we can reply.',ok:'Copied',page:'Page'}
          :{req:'Lütfen adınızı yazın.',mail:'Size dönebilmemiz için e-posta adresinizi yazın.',ok:'Kopyalandı',page:'Sayfa'};
  var err=f.querySelector('.form-err'), after=f.querySelector('.form-after'), text='';
  function val(n){var e=f.elements[n];return e?(e.value||'').trim():'';}
  function label(e){return e.closest('label').firstChild.textContent.replace(/\s*\(.*\)\s*$/,'').replace(/\?$/,'').trim();}
  function build(){
    var out=[];
    Array.prototype.forEach.call(f.elements,function(e){
      if(!e.name||e.type==='submit'||!e.closest('label')) return;
      var v=(e.value||'').trim(); if(v) out.push(label(e)+': '+v);
    });
    out.push(T.page+': '+(f.dataset.page||document.title));
    return out.join('\n');
  }
  function fail(msg,name){err.textContent=msg;err.hidden=false;f.elements[name].focus();}
  f.addEventListener('submit',function(ev){
    ev.preventDefault(); err.hidden=true;
    var way=(ev.submitter&&ev.submitter.value)||'wa';
    if(!val(EN?'name':'ad')) return fail(T.req,EN?'name':'ad');
    if(way==='mail'&&!val(EN?'email':'eposta')) return fail(T.mail,EN?'email':'eposta');
    text=build();
    var firm=val(EN?'company':'firma');
    var subj=(EN?'Wholesale enquiry':'Toptan / kurumsal teklif talebi')+(firm?' – '+firm:'');
    f.querySelector('[data-gmail]').href='https://mail.google.com/mail/?view=cm&fs=1&to=info@maccif.com&su='+encodeURIComponent(subj)+'&body='+encodeURIComponent(text);
    after.hidden=false;
    if(way==='wa'){window.open('https://wa.me/905054732655?text='+encodeURIComponent(subj+'\n\n'+text),'_blank','noopener');}
    else{location.href='mailto:info@maccif.com?subject='+encodeURIComponent(subj)+'&body='+encodeURIComponent(text);}
  });
  f.querySelector('[data-copy]').addEventListener('click',function(){
    var b=this,old=b.textContent;
    function done(){b.textContent=T.ok;setTimeout(function(){b.textContent=old;},2000);}
    if(navigator.clipboard){navigator.clipboard.writeText(text).then(done);}
    else{var t=document.createElement('textarea');t.value=text;document.body.appendChild(t);t.select();document.execCommand('copy');t.remove();done();}
  });
})();
