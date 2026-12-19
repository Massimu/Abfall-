// Image analysis runs in a worker. The image is never sent to a server.
const candidates = [
 [0,'a thin plastic shopping bag'],[1,'a plastic shampoo bottle'],
 [2,'an empty yogurt plastic cup'],[3,'a metal food tin can'],
 [5,'a milk or juice drink carton'],[8,'a shiny snack wrapper'],
 [10,'a disposable takeaway food tray'],[12,'a toothpaste tube'],
 [13,'a plastic detergent bottle'],[14,'white styrofoam packaging'],
 [16,'a plastic bucket'],[18,'a small plastic toy'],[20,'metal cutlery'],
 [21,'a frying pan'],[22,'a metal cooking pot'],[26,'thin plastic packaging film'],
 [28,'a banana peel'],[29,'fruit scraps'],[30,'vegetable scraps'],
 [31,'eggshells'],[32,'leftover bread'],[35,'leftover cooked food'],
 [36,'used coffee grounds'],[39,'grass clippings'],[40,'fallen leaves'],
 [45,'kitchen paper with food scraps'],[48,'clean office paper'],
 [51,'a clean cardboard box'],[52,'a cardboard egg carton'],
 [60,'a clean pizza box'],[62,'a used diaper'],[63,'a used tissue'],
 [65,'a printed thermal paper receipt'],[66,'a greasy pizza box with food stains'],
 [67,'a ceramic mug'],[68,'a broken ceramic plate'],[69,'a drinking glass'],
 [71,'used cat litter'],[78,'a compostable plastic bag'],
 [89,'a glass bottle'],[90,'a food glass jar'],[94,'a clean shirt'],
 [95,'a pair of jeans'],[96,'a pair of shoes'],[101,'a mobile phone'],
 [102,'a laptop computer'],[104,'an electrical charging cable'],
 [105,'a coffee machine'],[106,'a toaster'],[107,'a power bank'],
 [110,'an LED light bulb'],[114,'a household battery'],
 [116,'a small button battery'],[118,'a paint can with liquid paint'],
 [119,'a bottle of drain cleaner'],[121,'a motor oil container'],
 [124,'a gas cylinder'],[126,'a damaged swollen lithium battery'],
 [128,'a sofa'],[129,'a mattress'],[132,'construction rubble'],
 [137,'a compact disc DVD'],[140,'a returnable deposit beverage bottle'],
 [143,'a fire extinguisher'],[168,'raw meat scraps'],
 [169,'a ballpoint pen'],[182,'a mercury thermometer'],
 [231,'a worn cleaning sponge'],[234,'a wet wipe'],
 [237,'a plastic coated paper cup'],[238,'a coffee capsule'],
 [249,'a swollen phone battery'],[257,'a used medical needle']
];
let classifierPromise;
self.onmessage=async({data})=>{
 try{
  if(!classifierPromise){
   self.postMessage({type:'status',stage:'loading'});
   classifierPromise=(async()=>{
    const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
    env.allowLocalModels=false;
    if(env.backends.onnx.wasm)env.backends.onnx.wasm.numThreads=1;
    return pipeline('zero-shot-image-classification','Xenova/clip-vit-base-patch32',
      {device:'wasm',dtype:'q8',progress_callback:p=>{
       if(p.status==='progress'&&Number.isFinite(p.progress))
        self.postMessage({type:'progress',file:p.file,progress:p.progress});
      }});
   })();
  }
  const classifier=await classifierPromise;
  self.postMessage({type:'status',stage:'analyzing'});
  const url=URL.createObjectURL(data.blob);
  try{
   const output=await classifier(url,candidates.map(x=>x[1]));
   const matches=output.slice(0,5).map(x=>({id:candidates.find(c=>c[1]===x.label)?.[0],score:x.score})).filter(x=>Number.isInteger(x.id));
   self.postMessage({type:'result',matches});
  }finally{URL.revokeObjectURL(url)}
 }catch(e){classifierPromise=null;self.postMessage({type:'error',message:String(e?.message||e)})}
};
