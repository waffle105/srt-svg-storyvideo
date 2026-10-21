import React from 'react';
import {Composition} from 'remotion';
import project from '../project.json';
import {Film} from './Film.jsx';

export const VideoRoot=()=> <Composition id="CityLifeVideo" component={Film}
  width={project.width} height={project.height} fps={project.fps}
  durationInFrames={project.durationInFrames}
  calculateMetadata={({props})=>({durationInFrames:props.renderDurationSec
    ?Math.max(1,Math.ceil(props.renderDurationSec*project.fps)):project.durationInFrames})}/>;
