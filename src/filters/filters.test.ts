import {test} from 'node:test';import assert from 'node:assert/strict';
import {filters} from './index';import {extractTile,makeTiles} from '../utils/tiles';
test('grayscale matches truncated Java luminance and preserves alpha',()=>{
 const out=filters.grayscale.apply({data:new Uint8ClampedArray([255,0,0,100,0,255,0,255,0,0,255,0]),width:3,height:1});
 assert.deepEqual([...out],[54,54,54,100,182,182,182,255,18,18,18,0]);
});
test('all filters preserve dimensions and produce clamped bytes',()=>{for(const filter of Object.values(filters)){const data=new Uint8ClampedArray([0,50,255,255,255,200,80,90]);const out=filter.apply({data,width:2,height:1});assert.equal(out.length,data.length);assert.ok(out instanceof Uint8ClampedArray);assert.notEqual(out,data);}});
test('edge tiles cover every pixel exactly once',()=>{const visited=new Uint8Array(13*17);for(const tile of makeTiles(13,17,5))for(let y=tile.y;y<tile.y+tile.height;y++)for(let x=tile.x;x<tile.x+tile.width;x++)visited[y*13+x]++;assert.ok(visited.every(n=>n===1));});
test('tiled filtering equals whole-image filtering, including convolution halos',()=>{
 const width=17,height=13,data=new Uint8ClampedArray(width*height*4);for(let i=0;i<data.length;i++)data[i]=(i*17+31)%256;
 for(const filter of Object.values(filters))for(const size of [5,10,20]){
  const expected=filter.apply({data,width,height}),actual=new Uint8ClampedArray(data.length);
  for(const tile of makeTiles(width,height,size)){
   const {pixels,offsetX,offsetY}=extractTile({data,width,height},tile,filter.radius);const processed=filter.apply(pixels);
   for(let y=0;y<tile.height;y++)actual.set(processed.subarray(((y+offsetY)*pixels.width+offsetX)*4,((y+offsetY)*pixels.width+offsetX+tile.width)*4),((y+tile.y)*width+tile.x)*4);
  }
  assert.deepEqual(actual,expected,`${filter.id}, tile size ${size}`);
 }
});
test('invert and brightness produce expected pixel values',()=>{const pixels={data:new Uint8ClampedArray([20,100,250,77]),width:1,height:1};assert.deepEqual([...filters.invert.apply(pixels)],[235,155,5,77]);assert.deepEqual([...filters.brightness.apply(pixels)],[25,125,255,77]);});
