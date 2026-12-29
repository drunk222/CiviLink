// Drawings follow the photographed objects. The layers describe parts, not reconstructed originals.
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const rotate=(n,s,offset=0)=>repeat(n,i=>`<g transform="rotate(${i*360/n+offset} 120 120)">${s}</g>`);
const flower=(x,y,r,c='#c96a48',n=6)=>`<g transform="translate(${x} ${y}) scale(${r/10})" stroke-width=".65" stroke="#fff4d6" fill="${c}">${repeat(n,i=>`<ellipse cy="-5" rx="3" ry="5" transform="rotate(${i*360/n})"/>`)}<circle r="2.5" fill="#dab061"/></g>`;
const sprig=`<path d="M0 0q-8-12 4-21m-6 11q5-7 12-5m-11 9q-8-1-9-9" fill="none"/><path d="M-2-9Q-14-13-10-19Q-3-17-2-9M0-3Q4-13 10-9Q9-3 0-3" fill="#639285"/>`;
const leaf=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${sprig}</g>`;
const ring=(r,c,w=1)=>`<circle cx="120" cy="120" r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const porcelain='<circle cx="120" cy="120" r="107" fill="#fcf7e8" stroke="#b39157"/>'+ring(103,'#305b76')+ring(99,'#305b76',.6);
const body=(d,s='')=>`<path d="${d}" fill="#e0ede3"/>${s}`;
const bird=`<path d="M112 43q-2-11 5-9l8 1-8 2 5 6q9-1 11 8l-9-3-6 1zM118 48l-4 9m9-9 1 9" fill="#b65b39"/>`;
const mountains='<path d="M56 110l11-28 9 4 9-19 14 19 12 9-31 1M163 90l10-21 13 39-14-8M67 153q31-4 33 21l-27-14M145 162l13-22 23 6" fill="#87aaa7"/><path d="M65 107l6-17 6 2m2-2 7-16 10 14M171 85l7 13M79 113h23m45 22h8m-62 8h33M71 159l12-1 7 6"/>';
const butterfly='<path d="M113 107q-22-11-7 4-12 10 6 3 16 8 8-4 10-13-7-3l2 9" fill="#ca6d4c"/>';
const dragon='M99 47C87 46 78 26 65 37Q56 42 65 71L79 109L71 141Q66 150 73 163L88 190L91 182L79 154L87 108L72 63Q62 36 81 48L93 58Z';
const head='M107 58L102 48Q94 44 94 36L77 34Q91 25 102 26L110 15L114 24L121 10L126 25Q150 18 145 44L135 57Z';
const giltDetails='<g stroke="#93602b" stroke-width=".75" fill="none"><path d="M108 34Q120 28 133 34M106 45h28M89 214h64"/>'+repeat(10,i=>`<path transform="translate(${91+i*6} 215)" d="M-3 3Q0-3 3 3"/>`)+'</g>';
const gold='#dfb35f', blue='#235177';
// Flat rim, painted border, then river and boat. Keep later gilding on its own layer.
const octagon=(r,stroke,fill='none',w=1)=>`<polygon points="${repeat(8,i=>{
  const a=(i+.5)*Math.PI/4;
  return (120+r*Math.sin(a))+','+(120-r*Math.cos(a))+' ';
})}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
const octagonalPlate=octagon(116,blue,'#fffaf0',1.4)+octagon(112,blue)+octagon(108,blue,'none',.55)+
  rotate(8,flower(120,32,10,blue,10)+flower(96,33,5,blue)+flower(144,33,5,blue)+
    '<path d="M80 27Q95 47 115 35M125 35Q144 46 160 27M96 39q-7-3-10 0M140 39q12 7 16-3" fill="none" stroke-width="1"/>')+
  octagon(83,blue)+octagon(80,blue,'none',.65)+
  '<g fill="none" stroke="#487a96" stroke-width=".8"><path d="M59 117q15-5 31 0t11 0M62 122q12-4 28 0M72 127h24M146 122q13-4 27 0M143 127h19M84 148q16-4 29 0t29 0M104 153h27M109 159h17M140 103h25M139 108h20"/>'+
  '<path d="M72 125q12-7 7-25m0 13-10-9m11 4 7-8M153 149q10-16 16-7M152 150l5-15"/>'+
  repeat(4,i=>`<path transform="translate(${i*3} ${i%2*4})" d="M68 104q1-9 8-3q6-7 9 1q6 1 1 4H68Z" fill="#7c9f98"/>`)+'</g>';
const art={
  50048:[
    body('M106 49H134L137 70Q147 79 135 88L139 131C143 147 184 155 168 189L151 212H89L72 189C56 155 97 147 101 131L105 88Q93 79 103 70Z',
    '<path d="M104 74Q120 69 136 74M104 85Q120 90 136 85M81 199Q120 207 159 199M86 204Q120 211 154 204M110 97L107 125M130 97L133 125M81 183q20-4 26-29l19-12M118 195q7-18 31-29"/>'+leaf(128,181)+flower(131,159,10)+flower(97,178,7)+flower(115,78,7)),
    '<path d="M84 151C51 123 76 79 22 64L45 60C72 67 68 102 100 125L96 138Z"/><path d="M38 65Q57 71 63 104T88 144M65 100l9-6M72 117l11-7" fill="none"/>',
    '<path d="M134 83C166 43 222 54 199 105L158 159L151 150C179 113 217 56 162 78L136 94Z"/><path d="M151 77Q193 44 201 79M181 122L165 147" fill="none"/>',
    '<path d="M103 50V36Q103 28 116 26L120 13L125 26Q139 28 138 36V50Z M100 37H141V43H100Z M87 210H153L157 219H83Z"/><path d="M110 34Q120 27 132 34M90 215H150"/>'
  ].map((piece,i)=>i===3?piece+giltDetails:piece),
  240:[
    body('M107 45H133L139 103C144 126 177 137 177 171C177 195 157 211 151 215H89C83 211 63 195 63 171C63 137 96 126 101 103Z',
      '<path d="M105 60H135M105 64H135M102 99H138M101 103H139M100 109H140M95 117H145M80 202Q120 209 160 202" stroke-width="3"/>'+repeat(5,i=>`<path d="M${106+i*6} 95l2-27 2 27" fill="#255479"/>`)+
      '<path d="M70 171q25 22 51-4t48-7M89 194q42-18 58-60M86 140q31 8 39 51" fill="none"/>'+[[89,158],[117,136],[149,165],[119,189]].map(([x,y])=>flower(x,y,12,blue,9)).join('')),
    '<path d="M105 48V31Q120 10 135 31V48Z" fill="#d5d6c4"/><path d="M105 34H135M105 40H135M104 47H136M112 28Q120 20 128 28"/><path d="M104 51H136" stroke="#b64c2d" stroke-dasharray="3 2"/>'
  ],
  131791:[
    body('M106 50L101 65Q90 72 82 90C74 111 99 155 105 180L91 208H151L136 180C142 150 165 114 157 90Q153 72 137 65L135 50Z',
    '<path d="M99 68H141M85 85Q120 97 155 85M83 89Q120 101 157 89M95 147Q120 159 145 147M104 175H137M101 187H140M95 201H146"/>'+[98,120,142].map(x=>`<ellipse cx="${x}" cy="120" rx="10" ry="21"/>`+flower(x,120,8,'#72978b')).join('')+repeat(8,i=>`<path d="M${98+i*6} 146l3-12 3 13"/>`)),
    `<path d="${head}"/><path d="M95 39l18 6 24-5M105 49l14 5 16-6M116 30l13 8 7-9"/><circle cx="103" cy="32" r="2" fill="#123b48"/>`,
    `<path d="${dragon}" transform="translate(240) scale(-1 1)"/><path d="M170 44Q179 59 157 105L164 144L152 168M145 41l4 10M154 35l4 10" fill="none"/>`
  ],
  132680:[
    body('M107 51H133L136 81C146 100 199 100 197 153Q197 187 154 211H86Q44 190 43 153C42 104 95 98 104 81Z',
    '<path d="M104 79H136M99 89Q120 98 141 89M67 112Q120 128 173 112M72 200Q120 209 168 200M61 152Q100 93 120 155T177 143M77 165Q120 189 170 158" fill="none"/>'+leaf(103,167,1.6)+leaf(145,176,1.5)+flower(109,134,11,'#94aa91',9)),
    `<path d="${head}"/><circle cx="104" cy="32" r="3"/><path d="M100 45Q125 57 139 39M111 33l12 9 13-12"/>`,
    '<path d="M135 51Q168 30 167 66L169 108L158 102L155 61Q152 47 137 60ZM62 120Q42 76 24 69L44 69L83 107Z"/><path d="M143 51Q162 39 162 65L163 100M41 75L68 111"/>'
  ],
  164:[
    octagonalPlate+mountains+'<path d="M91 134Q119 152 146 132L134 140H103ZM104 135V124H130V135M101 125l6-6h21l5 6z" fill="#518494"/>',
    octagon(114,gold,'none',1.8)+rotate(3,flower(120,44,10)+leaf(138,48,.7)+flower(142,35,5))+ring(70,gold,2)+rotate(36,'<path d="M115 51l5-4 5 4"/>')+butterfly+'<g transform="translate(12 43)">'+bird+'</g>'+flower(151,119,9)+'<path d="M109 97V76m-11 17 11-6 11 6zm4-9 7-5 7 5zm8 47h17" />'+[111,117,123].map(x=>`<circle cx="${x}" cy="129" r="2"/><path d="M${x-2} 135l2-4 2 4"/>`).join('')
  ],
  136:[
    '<g transform="translate(51.6 51.6) scale(.57)">'+porcelain+rotate(6,'<path d="M120 89Q74 62 120 25Q166 62 120 89Z" fill="#e5eeeb"/>'+leaf(119,76,1.1)+flower(124,51,10,blue))+flower(120,120,27,blue,12)+ring(34,blue)+'</g>',
    ring(86,'#98623c',38)+ring(106,gold,2)+ring(66,gold,2)+rotate(4,'<circle cx="120" cy="38" r="21" fill="#f8eccf"/>',45)+rotate(2,bird,45)+rotate(2,leaf(120,54)+flower(124,32,9),135)
  ],
  142:[
    porcelain+ring(52,blue)+ring(55,gold,2)+ring(94,blue,4)+rotate(3,'<path d="M74 41Q120 5 166 41L145 72Q120 57 95 72Z" fill="#295073"/>'+flower(110,43,12)+flower(134,50,9,gold))+
    rotate(3,leaf(120,58)+flower(124,37,11)+flower(106,50,6,blue),60),
    '<path d="M107 106H133L128 116Q144 129 128 143H112Q96 129 112 116Z" fill="#42798a"/><path d="M84 145H156M92 150H148M100 154H140M115 106L98 94M125 106L143 90M120 103V81"/>'+flower(120,84,12)+flower(98,93,9,blue)+flower(142,94,10)+flower(117,128,9)
  ],
  239:[
    porcelain+'<path d="M79 194Q110 173 108 147M153 184Q123 179 104 140M88 183l7-22 14 9 5-11 19 27z" fill="#82a6b6"/>'+leaf(140,179,1.3)+flower(95,150,17,blue,14)+flower(129,156,16,blue,12)+flower(112,134,13,blue,13),
    '<path d="M157 82Q137 55 142 82Q132 96 156 88Q176 107 174 86Q186 62 157 82L154 95M156 81l-5-12m6 12 7-11" fill="#427398"/>'
  ]
};
export function drawing(id,focus=-1,visible=null,chronological=false){
  return art[id]?.map((shape,i)=>`<g fill="${i?gold:'none'}" stroke="${i?'#9a552d':'#214f60'}" stroke-width="1.45" stroke-linejoin="round" stroke-linecap="round" opacity="${visible ? (visible.includes(i)?1:chronological&&!visible.includes(0)? .14 : chronological?0:.12) : focus<0||focus===i?1:.18}">${shape}</g>`).join('')||'';
}
