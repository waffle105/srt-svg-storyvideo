import fs from 'node:fs/promises';
import path from 'node:path';
import {bundle} from '@remotion/bundler';
import {selectComposition,renderMedia,renderStill} from '@remotion/renderer';
import {readJson,browserPath} from './runtime.mjs';
import {fingerprint} from './fingerprint.mjs';

const mode=process.argv[2]||'sample';
if(!['test','sample','full'].includes(mode))throw new Error('Use test, sample or full.');
const project=await readJson('project.json'),plan=await readJson('storyboard.json'),review=await readJson('review-state.json'),cues=await readJson('src/captions.json');
const checkpointOk=value=>value&&['approved','waived'].includes(value.status)&&typeof value.evidence==='string'&&value.evidence.trim().length>0;
if(mode!=='test'){
  if(plan.status!=='designed')throw new Error('Design the content-specific storyboard before a formal sample.');
  if(!checkpointOk(review.visual))throw new Error('Show the actual keyframes and record the user visual confirmation first.');
  if(!project.audioFile&&project.audioDecision!=='silent')throw new Error('Confirm silent output or select narration before a formal sample.');
}
const sourceHash=await fingerprint();
if(mode==='full'){
  if(!checkpointOk(review.sample))throw new Error('Obtain user confirmation of the animation sample first.');
  if(review.sample.status!=='waived'&&review.sample.fingerprint!==sourceHash)throw new Error('The project changed since sample approval. Review the affected changes and refresh confirmation.');
}
let duration=mode==='test'?Math.min(3,project.durationSeconds):mode==='sample'?Math.min(30,project.durationSeconds):project.durationSeconds;
const secondsIndex=process.argv.indexOf('--seconds');
if(secondsIndex>=0){const requested=Number(process.argv[secondsIndex+1]);if(!Number.isFinite(requested)||requested<=0)throw new Error('Invalid --seconds value.');duration=Math.min(duration,requested);}
let contentEnd=Math.min(project.contentEndSeconds,duration);
if(mode==='sample'){
  const complete=cues.filter(c=>c.endMs<=duration*1000+1);
  if(!complete.length)throw new Error('No full subtitle fits in this sample; confirm a longer sample or a sentence-level cut.');
  contentEnd=complete.at(-1).endMs/1000;
}
let previousEnd=0;
for(const scene of plan.scenes){
  if(scene.start<previousEnd-.04||scene.start>previousEnd+.04||scene.end<=scene.start)throw new Error('Storyboard has a gap, overlap or invalid range.');
  previousEnd=scene.end;
}
if(previousEnd+1/project.fps<project.durationSeconds)throw new Error('Storyboard does not cover the project.');
await fs.mkdir('out/qa',{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('src/index.jsx'),publicDir:path.resolve('public'),outDir:path.resolve('.cache/bundle')});
const browserExecutable=browserPath(),inputProps={renderDurationSec:duration,contentEndSec:contentEnd,watermark:mode==='test'};
const composition=await selectComposition({serveUrl,id:'CityLifeVideo',browserExecutable,inputProps});
for(const frame of [...new Set([0,Math.floor(composition.durationInFrames/2),composition.durationInFrames-1])]){
  await renderStill({serveUrl,composition,browserExecutable,inputProps,frame,output:path.resolve(`out/qa/${mode}-${frame}.png`)});
}
let basename=mode==='test'?'technical-test':mode==='sample'?'sample':'video',filename=basename+'.mp4';
for(let n=2;;n++){try{await fs.access(path.join('out',filename));filename=basename+'-v'+n+'.mp4';}catch{break;}}
let last=-1;
await renderMedia({serveUrl,composition,browserExecutable,inputProps,codec:'h264',audioCodec:'aac',pixelFormat:'yuv420p',crf:18,concurrency:4,
  outputLocation:path.resolve('out',filename),onProgress:({progress})=>{const p=Math.floor(progress*100/10)*10;if(p!==last){console.log(`Render ${p}%`);last=p;}}});
await fs.writeFile(`out/${mode}-render-info.json`,JSON.stringify({mode,file:filename,width:composition.width,height:composition.height,fps:composition.fps,frames:composition.durationInFrames,durationSeconds:composition.durationInFrames/composition.fps,contentEndSeconds:contentEnd,audioExpected:Boolean(project.audioFile),fingerprint:sourceHash},null,2));
console.log(`Rendered ${path.resolve('out',filename)}${project.audioFile?'':' (silent)'}`);
