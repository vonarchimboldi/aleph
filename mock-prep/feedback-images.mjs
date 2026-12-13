const edge=1152;
const overlap=96;

export function* tilesFor(width,height) {
  for (let y=0;y<height;y+=edge-overlap) {
    for (let x=0;x<width;x+=edge-overlap) {
      yield {x,y,width:Math.min(edge,width-x),height:Math.min(edge,height-y)};
      if (x+edge>=width) break;
    }
    if (y+edge>=height) break;
  }
}

async function decode(file) {
  try {return await createImageBitmap(file);}
  catch {
    const url=URL.createObjectURL(file);
    try {
      const image=new Image();
      image.src=url;
      await image.decode();
      return image;
    } finally {URL.revokeObjectURL(url);}
  }
}

export async function* screenshotTiles(file) {
  const source=await decode(file);
  const canvas=document.createElement("canvas");
  const context=canvas.getContext("2d",{alpha:false});
  if (!context) throw Error("This browser could not prepare the screenshot.");
  const width=source.naturalWidth??source.width,height=source.naturalHeight??source.height;
  let index=0;
  try {
    for (const tile of tilesFor(width,height)) {
      yield {index:++index,tile,width,height, image() {
        canvas.width=tile.width;
        canvas.height=tile.height;
        context.fillStyle="#fff";
        context.fillRect(0,0,tile.width,tile.height);
        context.drawImage(source,tile.x,tile.y,tile.width,tile.height,0,0,tile.width,tile.height);
        for(const quality of [0.94,0.84,0.72,0.58]) {
          const image=canvas.toDataURL("image/jpeg",quality);
          if(image.length<=1_400_000) return image;
        }
        canvas.width=Math.ceil(tile.width/2);
        canvas.height=Math.ceil(tile.height/2);
        context.fillStyle="#fff";
        context.fillRect(0,0,canvas.width,canvas.height);
        context.drawImage(source,tile.x,tile.y,tile.width,tile.height,0,0,canvas.width,canvas.height);
        return canvas.toDataURL("image/jpeg",0.84);
      }};
    }
  } finally {source.close?.();}
}
