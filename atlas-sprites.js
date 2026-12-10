let promise;
export function atlasSprites(){
  if(!promise)promise=fetch('data/image-atlas.json').then(response=>{if(!response.ok)throw Error('图像索引未能加载');return response.json();}).then(async manifest=>{
    const sheets=await Promise.all(manifest.cover.map(src=>new Promise(resolve=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=src;})));
    return {manifest,sheets};
  }).catch(error=>{promise=null;throw error;});
  return promise;
}
