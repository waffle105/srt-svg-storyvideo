export function wrapCaption(value,maxChars=34){
  const source=String(value).split(/\r?\n/).filter(Boolean),lines=[];
  for(const original of source){
    let rest=Array.from(original);
    while(rest.length>maxChars){
      let take=maxChars;
      for(let i=maxChars-1;i>=Math.floor(maxChars*.55);i--){
        if(/[，。；、！？\s,.;!?]/.test(rest[i])){take=i+1;break;}
      }
      lines.push(rest.splice(0,take).join('').trim());
    }
    if(rest.length)lines.push(rest.join(''));
  }
  return lines;
}
