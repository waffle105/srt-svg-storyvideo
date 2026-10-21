import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import {drawScene} from '../src/scenes.js';
import {readJson} from './runtime.mjs';

const project=await readJson('project.json'),plan=await readJson('storyboard.json');
await fs.mkdir('out/keyframes',{recursive:true});
const report=[];
for(const [i,scene] of plan.scenes.entries()){
  const id=String(scene.id||i+1).replace(/[^a-zA-Z0-9_-]/g,'-');
  const name=`${String(i+1).padStart(2,'0')}-${id}`;
  const t=Math.min(1.2,Math.max(.1,(scene.end-scene.start)/2));
  const raw=drawScene({...scene,cityName:scene.cityName??project.cityName},t);
  await fs.writeFile(path.join('out/keyframes',name+'.svg'),raw);
  await sharp(Buffer.from(raw)).resize(project.width,project.height).png().toFile(path.join('out/keyframes',name+'.png'));
  report.push({id:scene.id,start:scene.start,end:scene.end,purpose:scene.purpose,svg:name+'.svg',png:name+'.png'});
}
await fs.writeFile('out/keyframes/manifest.json',JSON.stringify({storyboardStatus:plan.status,frames:report},null,2));
console.log(`Exported ${report.length} SVG/PNG pairs to out/keyframes. Storyboard status: ${plan.status}`);
