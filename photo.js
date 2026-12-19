// Camera-first, private photo suggestions. No image is uploaded or persisted.
(function(){
 const $=id=>document.getElementById(id);
 const tr=(en,de)=>document.documentElement.lang==='de'?de:en;
 const launch=$('photoLaunch');
 launch.disabled=false;
 const dialog=document.createElement('dialog');dialog.id='photoDialog';
 dialog.innerHTML='<div class="modal"><div class="modal-top"><span class="step-label">AI · AbfallKompass</span><button type="button" class="close" id="photoClose" aria-label="Close">×</button></div>'+
 '<h2 id="photoTitle"></h2><p id="photoIntro" class="muted"></p>'+
 '<div class="actions"><button type="button" class="primary" id="photoCamera"></button><button type="button" class="secondary" id="photoGallery"></button></div>'+
 '<div id="liveCamera" hidden><video id="liveVideo" autoplay muted playsinline style="width:100%;max-height:300px;border-radius:12px;background:#102b31"></video><div class="actions"><button type="button" class="primary" id="liveSnap"></button><button type="button" class="secondary" id="liveStop"></button></div></div>'+
 '<button type="button" class="secondary" id="deviceCamera" hidden></button>'+
 '<input hidden type="file" id="photoCapture" accept="image/*" capture="environment"><input hidden type="file" id="photoFile" accept="image/*">'+
 '<img id="photoPreview" alt="" hidden style="width:100%;max-height:250px;object-fit:contain;margin:14px 0;border-radius:12px;background:#edf2ee">'+
 '<div class="actions"><button type="button" class="primary" id="photoAnalyze" hidden></button><button type="button" class="secondary" id="photoClear" hidden></button><button type="button" class="secondary" id="photoCancel" hidden></button></div>'+
 '<p id="photoStatus" role="status" aria-live="polite"></p><progress id="photoProgress" max="100" hidden style="width:100%"></progress>'+
 '<div id="photoMatches"></div><p id="photoPrivacy" class="muted"></p></div>';
 document.body.append(dialog);
 let worker=null,blob=null,url=null,busy=false,sequence=0,watchdog=null,deadline=null,stream=null,cameraRequest=0;
 function labels(){
  launch.textContent=tr('📷 Check a photo','📷 Foto prüfen');
  $('photoTitle').textContent=tr('Identify waste by photo','Abfall per Foto erkennen');
  $('photoIntro').textContent=tr('Photograph one item on a plain background. Review the suggestions and confirm its material and condition.','Fotografiere einen Gegenstand vor einem ruhigen Hintergrund. Vorschläge prüfen und Material sowie Zustand bestätigen.');
  $('photoCamera').textContent=tr('Open live camera','Live-Kamera öffnen');
  $('liveSnap').textContent=tr('Capture frame','Bild aufnehmen');
  $('liveStop').textContent=tr('Stop camera','Kamera schließen');
  $('deviceCamera').textContent=tr('Use device camera instead','Gerätekamera verwenden');
  $('photoGallery').textContent=tr('Choose image','Bild auswählen');
  $('photoAnalyze').textContent=tr('Analyze photo','Foto analysieren');
  $('photoClear').textContent=tr('Remove photo','Foto entfernen');
  $('photoCancel').textContent=tr('Cancel analysis','Analyse abbrechen');
  $('photoPrivacy').textContent=tr('The app discards its temporary photo after analysis and keeps only suggestions on screen. The first analysis downloads a large AI model and needs internet. Suggestions can be wrong.','Die App verwirft ihr vorübergehendes Foto nach der Analyse und zeigt nur Vorschläge an. Beim ersten Mal wird ein großes KI-Modell heruntergeladen. Dafür ist Internet nötig. Vorschläge können falsch sein.');
 }
 function status(en,de){$('photoStatus').textContent=tr(en,de)}
 function setBusy(v){busy=v;$('photoCancel').hidden=!v;if(!v){clearTimeout(watchdog);clearTimeout(deadline)}$('photoAnalyze').disabled=v;$('photoCamera').disabled=v;$('photoGallery').disabled=v;$('photoClear').disabled=v;$('photoProgress').hidden=!v}
 function clearImage(){
  stopCamera();
  sequence++;if(url)URL.revokeObjectURL(url);url=null;blob=null;
  $('photoPreview').removeAttribute('src');$('photoPreview').hidden=true;
  $('photoAnalyze').hidden=true;$('photoClear').hidden=true;$('photoMatches').replaceChildren();$('photoStatus').textContent='';
  $('photoCapture').value='';$('photoFile').value='';
 }
 function heartbeat(){clearTimeout(watchdog);watchdog=setTimeout(()=>fail(true),180000)}
 function stop(){if(worker){worker.terminate();worker=null}setBusy(false)}
 launch.onclick=()=>{labels();dialog.showModal()};
 $('photoClose').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(busy)stop();clearImage()});
 function stopCamera(){
  cameraRequest++;
  if(stream){stream.getTracks().forEach(track=>track.stop());stream=null}
  $('liveVideo').srcObject=null;$('liveCamera').hidden=true;
 }
 $('liveStop').onclick=()=>{stopCamera();status('Camera stopped.','Kamera beendet.')};
 $('deviceCamera').onclick=()=>{stopCamera();$('photoCapture').click()};
 $('photoCamera').onclick=async()=>{
  clearImage();stopCamera();const request=cameraRequest;
  $('deviceCamera').hidden=true;
  if(!navigator.mediaDevices?.getUserMedia){
   $('deviceCamera').hidden=false;status('Live camera is unavailable. Use the device camera or choose an image.','Live-Kamera nicht verfügbar. Gerätekamera nutzen oder Bild auswählen.');return
  }
  status('Requesting camera access…','Kamerazugriff wird angefragt…');
  try{
   const next=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
   if(request!==cameraRequest||!dialog.open||busy){next.getTracks().forEach(t=>t.stop());return}
   stream=next;$('liveVideo').srcObject=stream;$('liveCamera').hidden=false;
   await $('liveVideo').play();
   status('Frame one item, then capture. No video is recorded.','Einen Gegenstand ins Bild nehmen und aufnehmen. Es wird kein Video aufgezeichnet.');
  }catch(e){
   if(request!==cameraRequest)return;
   stopCamera();$('deviceCamera').hidden=false;
   status('Camera access unavailable. Use the device camera or choose an image.','Kein Kamerazugriff. Gerätekamera nutzen oder Bild auswählen.');
  }
 };
 $('liveSnap').onclick=()=>{
  const video=$('liveVideo');if(!video.videoWidth||!stream)return;
  const canvas=document.createElement('canvas'),scale=Math.min(1,768/Math.max(video.videoWidth,video.videoHeight));
  canvas.width=Math.max(1,Math.round(video.videoWidth*scale));canvas.height=Math.max(1,Math.round(video.videoHeight*scale));
  canvas.getContext('2d').drawImage(video,0,0,canvas.width,canvas.height);
  stopCamera();const token=cameraRequest;
  canvas.toBlob(b=>{if(b&&dialog.open&&token===cameraRequest)loadImage(b)},'image/jpeg',0.9);
 };
 $('photoGallery').onclick=()=>{stopCamera();$('photoFile').click()};
 $('photoClear').onclick=clearImage;
 $('photoCancel').onclick=()=>{stop();clearImage();status('Analysis cancelled. You can try again.','Analyse abgebrochen. Du kannst es erneut versuchen.')};
 async function loadImage(file){
  if(!file||busy)return;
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
  status('These are visual guesses. Confirm the item, material and condition before disposal.','Dies sind Bildvorschläge. Gegenstand, Material und Zustand vor der Entsorgung prüfen.');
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
  $('photoMatches').replaceChildren();setBusy(true);$('photoProgress').removeAttribute('value');heartbeat();deadline=setTimeout(()=>fail(true),1200000);
  status('Loading the local model. The first download may take several minutes.','Lokales Modell wird geladen. Der erste Download kann einige Minuten dauern.');
  try{
   if(!worker){
    worker=new Worker(new URL('./photo-worker.js',document.baseURI),{type:'module'});
    worker.onmessage=({data})=>{
     if(!busy)return;heartbeat();
     if(data.type==='progress'){$('photoProgress').value=data.progress;status('Downloading model file · '+Math.round(data.progress)+'%','Modelldatei wird geladen · '+Math.round(data.progress)+'%')}
     if(data.type==='status'&&data.stage==='analyzing'){$('photoProgress').removeAttribute('value');status('Analyzing on this device…','Analyse auf diesem Gerät…')}
     if(data.type==='result'){stop();clearImage();showMatches(data.matches)}
     if(data.type==='error')fail();
    };
    worker.onerror=()=>fail();
   }
   worker.postMessage({blob});
  }catch(e){fail()}
 };
 function fail(stalled=false){stop();clearImage();if(stalled)status('Analysis stalled. Check your connection and retry, or use the guided check.','Analyse hängt. Verbindung prüfen und erneut versuchen oder die geführte Prüfung nutzen.');else status('Photo analysis could not start. Check your connection or try a newer browser. You can still use the guided check.','Fotoanalyse konnte nicht starten. Verbindung prüfen oder einen neueren Browser versuchen. Die geführte Prüfung bleibt verfügbar.');
 let b=document.createElement('button');b.className='secondary';b.textContent=tr('Guided check','Geführte Prüfung');b.onclick=()=>{dialog.close();startCheck()};$('photoMatches').replaceChildren(b)}
 labels();new MutationObserver(labels).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();

