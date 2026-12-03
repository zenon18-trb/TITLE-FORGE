import type { Pixels,FilterId } from '../filters/types';
export interface Tile {id:number;x:number;y:number;width:number;height:number}
export function makeTiles(width:number,height:number,size:number):Tile[]{
 const tiles:Tile[]=[];
 for(let y=0;y<height;y+=size)for(let x=0;x<width;x+=size)tiles.push({id:tiles.length,x,y,width:Math.min(size,width-x),height:Math.min(size,height-y)});
 return tiles;
}
// A halo supplies neighboring pixels to convolution filters, preventing tile seams.
export function extractTile(source:Pixels,tile:Tile,radius:number):{pixels:Pixels;offsetX:number;offsetY:number}{
 const left=Math.max(0,tile.x-radius),top=Math.max(0,tile.y-radius);
 const width=Math.min(source.width,tile.x+tile.width+radius)-left,height=Math.min(source.height,tile.y+tile.height+radius)-top;
 const data=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)data.set(source.data.subarray(((top+y)*source.width+left)*4,((top+y)*source.width+left+width)*4),y*width*4);
 return {pixels:{data,width,height},offsetX:tile.x-left,offsetY:tile.y-top};
}
export interface Job {tile:Tile;pixels:Pixels;offsetX:number;offsetY:number;filter:FilterId}
export interface TileResult {tile:Tile;data:Uint8ClampedArray;worker:number}
