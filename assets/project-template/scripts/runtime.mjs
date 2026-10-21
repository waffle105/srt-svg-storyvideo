import fs from 'node:fs';
import path from 'node:path';
import {createRequire} from 'node:module';
import {spawnSync} from 'node:child_process';
const require=createRequire(import.meta.url);

export function browserPath(){
  const paths=[process.env.CHROME_PATH,process.env.EDGE_PATH];
  if(process.platform==='win32'){
    for(const base of [process.env.PROGRAMFILES,process.env['PROGRAMFILES(X86)'],process.env.LOCALAPPDATA].filter(Boolean)){
      paths.push(path.join(base,'Google/Chrome/Application/chrome.exe'),path.join(base,'Microsoft/Edge/Application/msedge.exe'));
    }
  }else if(process.platform==='darwin')paths.push('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome','/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge');
  else paths.push('/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser');
  return paths.find(p=>p&&fs.existsSync(p));
}

export function mediaTool(name){
  const env=process.env[name.toUpperCase()+'_PATH'];
  if(env&&fs.existsSync(env))return env;
  const platform=process.platform,arch=process.arch;
  const suffix=platform==='win32'?`${platform}-${arch}-msvc`:platform==='linux'?`${platform}-${arch}-gnu`:`${platform}-${arch}`;
  try{
    const folder=path.dirname(require.resolve(`@remotion/compositor-${suffix}`));
    const file=path.join(folder,name+(platform==='win32'?'.exe':''));
    if(fs.existsSync(file))return file;
  }catch{}
  const probe=spawnSync(name,['-version'],{encoding:'utf8'});
  if(probe.status===0)return name;
  throw new Error(`${name} not found. Use Remotion's platform package or set ${name.toUpperCase()}_PATH.`);
}

export async function readJson(filename){return JSON.parse(await fs.promises.readFile(filename,'utf8'));}
