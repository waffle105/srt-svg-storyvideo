import {illustratedOpen,illustratedBook} from './art.js';

// Add scene-specific vector drawings here as the new storyboard develops.
export function drawScene(scene,t){
  if(scene.kind==='community')return illustratedOpen(scene,t);
  if(scene.kind==='document')return illustratedBook(scene,t);
  throw new Error(`No SVG drawing implemented for scene kind: ${scene.kind}`);
}
