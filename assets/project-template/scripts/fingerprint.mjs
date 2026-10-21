import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {pathToFileURL} from 'node:url';

export async function fingerprint(root=process.cwd()){
  const hash=crypto.createHash('sha256');
  async function visit(relative){
    const absolute=path.join(root,relative),stat=await fs.stat(absolute);
    if(stat.isDirectory())for(const name of (await fs.readdir(absolute)).sort())await visit(path.join(relative,name));
    else{hash.update(relative.replaceAll('\\','/'));hash.update(await fs.readFile(absolute));}
  }
  for(const relative of ['project.json','storyboard.json','package.json','src','public','scripts'])await visit(relative);
  return hash.digest('hex');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)console.log(await fingerprint());
