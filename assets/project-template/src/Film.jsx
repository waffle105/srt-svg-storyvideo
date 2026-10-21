import React from 'react';
import {AbsoluteFill,Audio,interpolate,staticFile,useCurrentFrame,useVideoConfig} from 'remotion';
import project from '../project.json';
import plan from '../storyboard.json';
import cues from './captions.json';
import {drawScene} from './scenes.js';
import {wrapCaption} from './caption-layout.js';

export function Film({contentEndSec,watermark=false}){
  const frame=useCurrentFrame(),{fps,durationInFrames}=useVideoConfig(),t=frame/fps;
  const end=Math.min(contentEndSec??project.contentEndSeconds,durationInFrames/fps);
  const active=plan.scenes.find(s=>t>=s.start&&t<s.end)||plan.scenes.at(-1);
  const local=Math.max(0,t-active.start),progress=Math.min(1,local/Math.max(.1,active.end-active.start));
  const camera=active.camera||{},from=camera.from||{},to=camera.to||{};
  const mix=(key,fallback)=> (from[key]??fallback)+((to[key]??fallback)-(from[key]??fallback))*progress;
  const eligible=cues.filter(c=>c.startMs<end*1000&&c.endMs<=end*1000+1);
  const cue=eligible.find(c=>t*1000>=c.startMs&&t*1000<c.endMs)
    ||(t>=end?eligible.at(-1):null);
  const lines=cue?wrapCaption(cue.text,project.subtitleCharsPerLine):[];
  const font=project.subtitleFontSize||46,captionHeight=lines.length*55+26;
  const volume=interpolate(frame,[0,4,Math.max(5,end*fps-5),Math.max(6,end*fps)],[0,1,1,0],{extrapolateLeft:'clamp',extrapolateRight:'clamp'});
  return <AbsoluteFill style={{backgroundColor:'#dbece7',fontFamily:'"Microsoft YaHei", "PingFang SC", sans-serif'}}>
    {project.audioFile&&<Audio src={staticFile(project.audioFile)}
      trimBefore={Math.round(project.sourceStartSeconds*fps)}
      trimAfter={Math.round((project.sourceStartSeconds+end)*fps)} volume={volume}/>}
    <svg width="100%" height="100%" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg">
      <g transform={`translate(${mix('x',0)} ${mix('y',0)}) scale(${mix('scale',1)})`}
        dangerouslySetInnerHTML={{__html:drawScene({...active,cityName:active.cityName??project.cityName},local)}}/>
      {lines.length>0&&<g><rect x="102" y={1048-captionHeight} width="1716" height={captionHeight} rx="8" fill="#173c48" opacity=".94"/>
        {lines.map((line,i)=><text key={i} x="960" y={1048-captionHeight+font+10+i*55} textAnchor="middle" fill="#fff8e6" fontSize={font} fontWeight="500">{line}</text>)}
      </g>}
      {(watermark||plan.status!=='designed')&&<g><rect x="1390" y="28" width="490" height="60" rx="6" fill="#173c48" opacity=".85"/>
        <text x="1635" y="69" textAnchor="middle" fill="#fff" fontSize="29">{watermark?'技术验证 · 非正式样片':'场景素材样板 · 待分镜设计'}</text></g>}
    </svg>
  </AbsoluteFill>;
}
