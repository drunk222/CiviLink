// Both vectors start at the top of the photo and run clockwise.
export function align(a,b){
 let best=Infinity,offset=0;
 for(let k=0;k<a.length;k++){
  let sum=0;
  for(let i=0;i<a.length;i++)sum+=(a[i]-b[(i+k)%b.length])**2;
  if(sum<best){best=sum;offset=k}
 }
 return {score:Math.sqrt(best/a.length),offset};
}
export function compareAll(samples){
 const ids=Object.keys(samples),pairs=[];
 ids.forEach((a,i)=>ids.slice(i+1).forEach(b=>{
  pairs.push({a,b,...align(samples[a][4],samples[b][4])});
 }));
 return pairs.sort((x,y)=>x.score-y.score);
}
