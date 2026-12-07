export const HUMAN_GALLERIES=Object.freeze([
  ["paintings","Paintings",0x36d5ff,0,.25,0],
  ["artist-old","Artist/Old",0xffc65a,0,.60,1],
  ["other-art","Other Art",0xbd79ff,1,.28,0],
  ["books-movies","Books/Movies",0x5c85ff,1,.65,1],
  ["personality","Personality",0x60efb2,2,.26,0],
  ["event","Event",0xff7c99,2,.72,1],
  ["artist-new","Artist/New",0xff9951,3,.56,0],
].map(([id,name,color,helix,progress,strand],i)=>Object.freeze({
  number:i+1,id:"human-"+id,name,color,helix,progress,strand,
  content:"human-placeholders",layout:"SPHERICAL",
  home:Object.freeze({pictureSize:100,gap:12,radius:0}),
})));
