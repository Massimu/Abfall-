// Camera-first, private photo suggestions. No image is uploaded or persisted.
(function(){
 const $=id=>document.getElementById(id);
 const tr=(en,de)=>document.documentElement.lang==='de'?de:en;
 const launch=document.createElement('button');
 launch.type='button';launch.className='check-launch';launch.id='photoLaunch';
 launch.style.cssText='background:#a5e5bb;color:#102b31;font-size:17px;margin-right:8px';
 $('examples').before(launch);
 const dialog=document.createElement('dialog');dialog.id='photoDialog';
 dialog.innerHTML='<div class="modal"><div class="modal-top"><span class="step-label">AI · AbfallKompass</span><button type="button" class="close" id="photoClose" aria-label="Close">×</button></div>'+
 '<h2 id="photoTitle"></h2><p id="photoIntro" class="muted"></p>'+
 '<div class="actions"><button type="button" class="primary" id="photoCamera"></button><button type="button" class="secondary" id="photoGallery"></button></div>'+
 '<input hidden type="file" id="photoCapture" accept="image/*" capture="environment"><input hidden type="file" id="photoFile" accept="image/*">'+
 '<img id="photoPreview" alt="" hidden style="width:100%;max-height:250px;object-fit:contain;margin:14px 0;border-radius:12px;background:#edf2ee">'+
 '<div class="actions"><button type="button" class="primary" id="photoAnalyze" hidden></button><button type="button" class="secondary" id="photoClear" hidden></button></div>'+
 '<p id="photoStatus" role="status" aria-live="polite"></p><progress id="photoProgress" max="100" hidden style="width:100%"></progress>'+
 '<div id="photoMatches"></div><p id="photoPrivacy" class="muted"></p></div>';
 document.body.append(dialog);
 let worker=null,blob=null,url=null,busy=false,sequence=0;
 function labels(){
  launch.textContent=tr('📷 Check a photo','📷 Foto prüfen');
  $('photoTitle').textContent=tr('Identify waste by photo','Abfall per Foto erkennen');
  $('photoIntro').textContent=tr('Photograph one item on a plain background. Review the suggestions and confirm its material and condition.','Fotografiere einen Gegenstand vor einem ruhigen Hintergrund. Vorschläge prüfen und Material sowie Zustand bestätigen.');
  $('photoCamera').textContent=tr('Take photo','Foto aufnehmen');
  $('photoGallery').textContent=tr('Choose image','Bild auswählen');
  $('photoAnalyze').textContent=tr('Analyze photo','Foto analysieren');
  $('photoClear').textContent=tr('Remove photo','Foto entfernen');
  $('photoPrivacy').textContent=tr('Photos stay on this device. The first analysis downloads a large AI model and needs internet. Browser storage may be cleared automatically. Suggestions can be wrong.','Fotos bleiben auf diesem Gerät. Bei der ersten Analyse wird ein großes KI-Modell heruntergeladen. Dafür ist Internet nötig. Der Browser kann gespeicherte Modelldaten löschen. Vorschläge können falsch sein.');
 }
 function status(en,de){$('photoStatus').textContent=tr(en,de)}
 function setBusy(v){busy=v;$('photoAnalyze').disabled=v;$('photoCamera').disabled=v;$('photoGallery').disabled=v;$('photoClear').disabled=v;$('photoProgress').hidden=!v}
 function clearImage(){
  sequence++;if(url)URL.revokeObjectURL(url);url=null;blob=null;
  $('photoPreview').removeAttribute('src');$('photoPreview').hidden=true;
  $('photoAnalyze').hidden=true;$('photoClear').hidden=true;$('photoMatches').replaceChildren();$('photoStatus').textContent='';
  $('photoCapture').value='';$('photoFile').value='';
 }
 function stop(){if(worker){worker.terminate();worker=null}setBusy(false)}
 launch.onclick=()=>{labels();dialog.showModal()};
 $('photoClose').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(busy)stop();clearImage()});
 $('photoCamera').onclick=()=>$('photoCapture').click();
 $('photoGallery').onclick=()=>$('photoFile').click();
 $('photoClear').onclick=clearImage;
 async function loadImage(file){
  if(!file)return;
  clearImage();const token=sequence;
  if(file.size>35*1024*1024){status('Image too large. Choose a photo under 35 MB.','Bild zu groß. Bitte ein Foto unter 35 MB wählen.');return}
  let local=URL.createObjectURL(file);
  try{
   let img=new Image();img.src=local;await img.decode();
   if(token!==sequence)return;
   let scale=Math.min(1,768/Math.max(img.naturalWidth,img.naturalHeight));
   let canvas=document.createElement('canvas');canvas.width=Math.max(1,Math.round(img.naturalWidth*scale));canvas.height=Math.max(1,Math.round(img.naturalHeight*scale));
   canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
   let resized=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',0.9));
   if(token!==sequence)return;
   if(!resized)throw new Error('Image conversion failed');
   blob=resized;url=URL.createObjectURL(blob);$('photoPreview').src=url;
   $('photoPreview').hidden=false;$('photoAnalyze').hidden=false;$('photoClear').hidden=false;
  }catch(e){if(token===sequence)status('Cannot read this image. Try JPEG or PNG.','Bild nicht lesbar. Bitte JPEG oder PNG versuchen.')}
  finally{URL.revokeObjectURL(local)}
 }
 $('photoCapture').onchange=e=>loadImage(e.target.files[0]);
 $('photoFile').onchange=e=>loadImage(e.target.files[0]);
 function showMatches(matches){
  let box=$('photoMatches');box.replaceChildren();
  status('Choose the closest match, then check its condition.','Wähle den passendsten Treffer und prüfe dann seinen Zustand.');
  let h=document.createElement('h3');h.textContent=tr('Possible matches','Mögliche Treffer');box.append(h);
  matches.forEach((m,i)=>{
   let x=DATA.find(v=>v.id===m.id);if(!x)return;
   let b=document.createElement('button');b.type='button';b.className='variant';
   b.textContent=(i+1)+'. '+x.icon+' '+x[lang];
   b.onclick=()=>{dialog.close();openDetail(x.id)};box.append(b);
  });
  let check=document.createElement('button');check.className='secondary';check.style.marginTop='10px';
  check.textContent=tr('None match · guided check','Kein Treffer · geführte Prüfung');
  check.onclick=()=>{dialog.close();startCheck()};box.append(check);
 }
 $('photoAnalyze').onclick=()=>{
  if(!blob||busy)return;
  $('photoMatches').replaceChildren();setBusy(true);$('photoProgress').removeAttribute('value');
  status('Loading the local model. The first download may take several minutes.','Lokales Modell wird geladen. Der erste Download kann einige Minuten dauern.');
  try{
   if(!worker){
    worker=new Worker(new URL('./photo-worker.js',document.baseURI),{type:'module'});
    worker.onmessage=({data})=>{
     if(data.type==='progress'){$('photoProgress').value=data.progress;status('Downloading model files…','Modelldateien werden geladen…')}
     if(data.type==='status'&&data.stage==='analyzing'){$('photoProgress').removeAttribute('value');status('Analyzing on this device…','Analyse auf diesem Gerät…')}
     if(data.type==='result'){setBusy(false);showMatches(data.matches)}
     if(data.type==='error')fail();
    };
    worker.onerror=()=>fail();
   }
   worker.postMessage({blob});
  }catch(e){fail()}
 };
 function fail(){stop();status('Photo analysis could not start. Check your connection or try a newer browser. You can still use the guided check.','Fotoanalyse konnte nicht starten. Verbindung prüfen oder einen neueren Browser versuchen. Die geführte Prüfung bleibt verfügbar.');
 let b=document.createElement('button');b.className='secondary';b.textContent=tr('Guided check','Geführte Prüfung');b.onclick=()=>{dialog.close();startCheck()};$('photoMatches').replaceChildren(b)}
 labels();new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
