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

function* imageTiles(source,page=1) {
  const canvas=document.createElement("canvas");
  const context=canvas.getContext("2d",{alpha:false});
  if(!context) throw Error("This browser could not prepare the page.");
  const width=source.naturalWidth??source.width,height=source.naturalHeight??source.height;
  let index=0;
  for(const tile of tilesFor(width,height)) {
    yield {page,index:++index,image() {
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
}

const pdfSource="https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/";
let pdfLibrary;
async function* pdfTiles(file) {
  pdfLibrary??=import(pdfSource+"pdf.mjs").catch(error=>{
    pdfLibrary=null;
    throw error;
  });
  const pdfjs=await pdfLibrary;
  pdfjs.GlobalWorkerOptions.workerSrc=pdfSource+"pdf.worker.mjs";
  const task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),isEvalSupported:false});
  try {
    const doc=await task.promise;
    for(let i=1;i<=doc.numPages;i++) {
      const page=await doc.getPage(i);
      const base=page.getViewport({scale:1});
      const viewport=page.getViewport({scale:Math.min(2,3000/Math.max(base.width,base.height))});
      const canvas=document.createElement("canvas");
      canvas.width=Math.ceil(viewport.width);
      canvas.height=Math.ceil(viewport.height);
      const context=canvas.getContext("2d",{alpha:false});
      await page.render({canvasContext:context,viewport}).promise;
      yield* imageTiles(canvas,i);
      page.cleanup();
    }
  } finally {await task.destroy();}
}

export async function* screenshotTiles(file) {
  if(file.type==="application/pdf") {
    yield* pdfTiles(file);
    return;
  }
  const source=await decode(file);
  try {yield* imageTiles(source);}
  finally {source.close?.();}
}
