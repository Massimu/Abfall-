// Source references and general guidance. Local decisions remain in the existing guide.
(function(){
 const tr=(en,de)=>document.documentElement.lang==='de'?de:en;
 const local={
  yellow:'https://alba-bs.de/service/abfallentsorgung/wertstoff.html',
  bio:'https://alba-bs.de/service/abfallentsorgung/bioabfall.html',
  paper:'https://alba-bs.de/service/abfallentsorgung/papier.html',
  rest:'https://alba-bs.de/service/abfallentsorgung/restabfall.html',
  glass:'https://alba-bs.de/service/wertstoffcontainer.html',
  textile:'https://alba-bs.de/service/wertstoffcontainer.html',
  elec:'https://alba-bs.de/service/abfallentsorgung/elektro.html',
  battery:'https://alba-bs.de/service/abfallentsorgung/elektro.html',
  hazard:'https://alba-bs.de/service/abfallentsorgung/schadstoff.html',
  bulky:'https://alba-bs.de/service/abfallentsorgung/sperrmuell/',
  other:'https://alba-bs.de/service/abfallkompass.html'
 };
 const uba='https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/richtiger-muelltrennung-ressourcen-schonen-umwelt';
 const electric='https://www.umweltbundesamt.de/umwelttipps-fuer-den-alltag/wohin-dem-elektroschrott-alte-elektrogeraete';
 const bio='https://www.bundesumweltministerium.de/faq/was-gehoert-in-die-biotonne-und-was-nicht';
 const city='https://www.braunschweig.de/leben/wohnen_energie_abfall/versorgung_entsorgung/wertstofftonne/die_wertstofftonne.php';
 const map='https://www.braunschweig.de/leben/wohnen_energie_abfall/usbs/wsc/uebersicht_wertstoffcontainer.php';
 const general={
  yellow:['Empty plastic, metal and composite sales packaging generally goes in the yellow bin or sack. Non-packaging plastic and metal rules vary by municipality.','Restentleerte Verkaufsverpackungen aus Kunststoff, Metall und Verbund kommen meist in die Gelbe Tonne oder den Gelben Sack. Für Nichtverpackungen gelten örtliche Regeln.'],
  bio:['Collect suitable kitchen and garden scraps separately. Keep plastic and compostable plastic out. Check local rules for individual food scraps.','Geeignete Küchen- und Gartenabfälle getrennt sammeln. Kunststoff und kompostierbaren Kunststoff fernhalten. Für einzelne Speisereste örtliche Regeln prüfen.'],
  paper:['Clean paper and cardboard belong in paper collection. Soiled, coated or thermal papers may need a different route.','Sauberes Papier und Pappe gehören in die Papiersammlung. Verschmutztes, beschichtetes oder Thermopapier kann einen anderen Entsorgungsweg benötigen.'],
  rest:['Residual waste is for material that cannot go into a separate collection. Check the item and its contents first.','Restabfall ist für Abfälle ohne passenden getrennten Sammelweg. Gegenstand und Inhalt zuerst prüfen.'],
  glass:['Only glass packaging belongs in glass containers, sorted by colour. Return deposit bottles to a suitable retailer. Drinking glasses and ceramics need a different route.','Nur Verpackungsglas nach Farben in Glascontainer geben. Pfandflaschen bei geeigneten Händlern zurückgeben. Trinkgläser und Keramik getrennt klären.'],
  textile:['Usable textiles can be donated or collected separately. Check the collection point’s acceptance rules for damaged or wet textiles.','Tragbare Textilien spenden oder getrennt sammeln. Annahmeregeln für beschädigte oder nasse Textilien prüfen.'],
  elec:['Electrical devices need separate collection or retailer take-back. Remove batteries only if safely removable without damage.','Elektrogeräte getrennt sammeln oder im Handel zurückgeben. Batterien nur entfernen, wenn dies zerstörungsfrei sicher möglich ist.'],
  battery:['Use a designated battery collection point. Never put batteries in household bins. Ask a specialist about damaged or swollen batteries.','Batterien zu einer Batteriesammelstelle bringen. Nie in Haushaltstonnen geben. Beschädigte oder aufgeblähte Akkus fachgerecht klären.'],
  hazard:['Keep hazardous contents separate and labelled. Ask the local hazardous-waste service about acceptance before transport. Do not mix or pour into drains.','Schadstoffe getrennt und beschriftet aufbewahren. Vor dem Transport die örtliche Schadstoffannahme fragen. Nicht mischen oder in den Abfluss geben.'],
  bulky:['Check local collection or recycling-yard acceptance for the material and size. Electrical and hazardous items need separate arrangements.','Örtliche Sperrmüll- oder Wertstoffhofannahme für Material und Größe prüfen. Elektrogeräte und Schadstoffe getrennt klären.'],
  other:['The route depends on the item and its contents. Check the municipal waste service before disposal.','Der Entsorgungsweg hängt von Gegenstand und Inhalt ab. Vorher die kommunale Abfallberatung prüfen.']
 };
 function link(label,url){let a=document.createElement('a');a.textContent=label;a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a}
 const original=openDetail;
 openDetail=function(id){
  original(id);let x=DATA.find(item=>item.id===id);if(!x)return;
  let previous=document.getElementById('smartReferences');if(previous)previous.remove();
  let block=document.createElement('div');block.id='smartReferences';block.style.cssText='margin-top:16px;border-top:1px solid var(--line);padding-top:12px';
  let title=document.createElement('h3');title.textContent=tr('Braunschweig sources','Quellen für Braunschweig');
  let refs=document.createElement('div');refs.className='actions';
  refs.append(link('ALBA Braunschweig ↗',local[x.cat]||local.other),link(tr('City guidance ↗','Stadt Braunschweig ↗'),x.cat==='yellow'?city:'https://www.braunschweig.de/leben/wohnen_energie_abfall/usbs/abfallratgeber.php'));
  block.append(title,refs);
  let details=document.createElement('details');details.style.marginTop='12px';
  let summary=document.createElement('summary');summary.textContent=tr('Germany-wide guidance','Allgemeine Hinweise für Deutschland');
  let p=document.createElement('p');p.textContent=(general[x.cat]||general.other)[document.documentElement.lang==='de'?1:0];
  let caveat=document.createElement('p');caveat.className='muted';caveat.textContent=tr('General guidance only. Your local waste authority sets collection rules. The photo cannot determine material, contents or condition.','Allgemeine Hinweise. Die örtliche Abfallberatung legt die Sammelregeln fest. Material, Inhalt und Zustand lassen sich aus einem Foto nicht sicher bestimmen.');
  details.append(summary,p,caveat,link('Umweltbundesamt ↗',x.cat==='elec'?electric:uba));
  if(x.cat==='bio')details.append(document.createTextNode(' · '),link(tr('Federal bio guidance ↗','Bundesweite Bio-Hinweise ↗'),bio));
  block.append(details);document.getElementById('variantArea').after(block);
 };
 let panel=document.createElement('section');panel.className='personal-panel';
 let title=document.createElement('h2');let desc=document.createElement('p');desc.className='muted';let refs=document.createElement('div');refs.className='actions';panel.append(title,desc,refs);
 document.getElementById('personalPanel').after(panel);
 function render(){
  title.textContent=tr('Official guidance','Offizielle Hinweise');
  desc.textContent=tr('Braunschweig rules take priority here. For another city, consult its waste service and use the general German guidance as a starting point.','Hier gelten vorrangig die Braunschweiger Regeln. Für andere Orte die jeweilige Abfallberatung und allgemeine Hinweise für Deutschland nutzen.');
  refs.replaceChildren(link('ALBA Abfallkompass ↗',local.other),link(tr('City waste guide ↗','Abfallratgeber der Stadt ↗'),'https://www.braunschweig.de/leben/wohnen_energie_abfall/usbs/abfallratgeber.php'),link(tr('Collection points map ↗','Wertstoffcontainer-Karte ↗'),map),link('Umweltbundesamt ↗',uba));
 }
 render();new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
