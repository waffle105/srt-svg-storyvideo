import fs from 'node:fs/promises';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {readJson,mediaTool} from './runtime.mjs';

const filename=process.argv[2];
if(!filename)throw new Error('Pass the rendered MP4 path.');
const target=path.resolve(filename),project=await readJson('project.json'),ffprobe=mediaTool('ffprobe'),ffmpeg=mediaTool('ffmpeg');
const probe=spawnSync(ffprobe,['-v','error','-show_entries','format=duration,size:stream=codec_type,codec_name,width,height,r_frame_rate,duration,nb_frames','-of','json',target],{encoding:'utf8'});
if(probe.status!==0)throw new Error(probe.stderr);
const report=JSON.parse(probe.stdout),video=report.streams.find(s=>s.codec_type==='video'),audio=report.streams.find(s=>s.codec_type==='audio');
if(!video||video.width!==project.width||video.height!==project.height)throw new Error('Unexpected video dimensions.');
const [num,den]=video.r_frame_rate.split('/').map(Number);
if(Math.abs(num/den-project.fps)>.001)throw new Error('Unexpected video frame rate.');
const filenameBase=path.basename(target);
const infos=(await fs.readdir('out')).filter(s=>s.endsWith('-render-info.json'));
let expected;
for(const info of infos){const data=await readJson(path.join('out',info));if(data.file===filenameBase)expected=data;}
if(expected&&Math.abs(Number(report.format.duration)-expected.durationSeconds)>.1)throw new Error('Unexpected media duration.');
if(project.audioFile&&!audio)throw new Error('Expected narration is missing.');
const decode=spawnSync(ffmpeg,['-v','error','-i',target,'-c:v','rawvideo','-c:a','pcm_s16le','-f','null','-'],{encoding:'utf8'});
if(decode.status!==0||decode.stderr.trim())throw new Error(`Media decode failed: ${decode.stderr}`);
let meanVolumeDb=null;
if(audio){
  const wav=spawnSync(ffmpeg,['-v','error','-i',target,'-t','30','-vn','-ac','1','-ar','16000','-c:a','pcm_s16le','-f','wav','-'],{maxBuffer:4*1024*1024});
  if(wav.status!==0)throw new Error(wav.stderr.toString());
  const offset=wav.stdout.indexOf(Buffer.from('data'))+8;
  if(offset<12)throw new Error('No decoded audio payload.');
  let sum=0;for(let i=offset;i+1<wav.stdout.length;i+=2)sum+=(wav.stdout.readInt16LE(i)/32768)**2;
  meanVolumeDb=20*Math.log10(Math.sqrt(sum/((wav.stdout.length-offset)/2)));
  if(!Number.isFinite(meanVolumeDb)||meanVolumeDb< -60)throw new Error('Audio is silent or unexpectedly quiet.');
}
report.validation={decodedAllFrames:true,audioExpected:Boolean(project.audioFile),audioPresent:Boolean(audio),meanVolumeDb:meanVolumeDb===null?null:Number(meanVolumeDb.toFixed(2))};
await fs.writeFile(target+'.checks.json',JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
