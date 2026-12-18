// Coordinates use a 400 × 250 reference frame for every captured screen.
// Each crop is placed independently so phones can omit secondary panels.
const layouts = {
  documind: [
    [[210,26,188,186, 188,18,188,9], [4,18,198,111, 20,64,264,-5]],
    [[209,27,186,64, 52,124,296,3], [6,43,193,62, 14,32,356,-3]],
  ],
  agentgate: [
    [[24,19,353,51, 18,19,364,0], [195,75,131,55, 66,73,268,0], [0,212,400,26, 0,203,400,0]],
    [[118,20,168,48, 53,8,294,0], [197,78,101,39, 28,95,344,0]],
  ],
  recoverflow: [
    [[5,70,390,174, 23,44,354,-4]],
    [[7,73,210,77, 14,10,372,-2], [22,164,208,55, 40,144,330,2]],
  ],
  cognispace: [
    [[0,0,88,247, 18,25,72,-7], [93,27,302,177, 89,31,293,4], [273,135,107,65, 213,122,163,-4]],
    [[94,34,175,58, 18,13,350,-3], [268,134,112,65, 91,110,222,3]],
  ],
  spendlog: [
    [[48,99,335,74, 18,29,364,0], [48,178,200,72, 32,128,281,-3]],
    [[48,100,180,58, 29,8,342,0], [49,178,198,72, 49,128,302,0]],
  ],
  tinygpt: [
    [[8,42,158,63, 18,30,210,-6], [228,120,158,130, 202,51,176,6], [12,130,205,119, 34,114,183,-3]],
    [[12,129,205,121, 14,14,372,0]],
  ],
  evalkit: [
    [[11,131,378,99, 15,75,370,0]],
    [[14,136,139,89, 10,61,199,0], [173,136,211,90, 218,84,173,0]],
  ],
  nanoscope: [
    [[5,5,380,84, 26,20,348,-3], [123,99,263,144, 55,80,290,2]],
    [[125,102,259,40, 16,27,366,0], [130,149,210,61, 16,100,366,0]],
  ],
  kvstore: [
    [[7,20,205,104, 15,15,228,-4], [5,176,389,74, 16,147,368,0]],
    [[10,184,141,16, 19,38,360,0], [10,203,295,47, 10,124,380,0]],
  ],
  play: [
    [[57,29,221,47, 20,26,291,-3], [62,81,275,100, 49,98,330,3]],
    [[65,86,195,90, 10,39,380,0]],
  ],
};

export default function Poster({slug}) {
  return (
    <div className="poster">
      <svg viewBox="0 0 400 250" className="print-lines" fill="none" stroke="currentColor">
        {['agentgate','evalkit','nanoscope'].includes(slug)
          ? Array.from({length:24},(_,i)=><path key={i} d={`M${i*18} 0v250`} />)
          : Array.from({length:17},(_,i)=><ellipse key={i} cx="200" cy="125"
              rx={95+i*11} ry={25+i*8} transform="rotate(-22 200 125)" />)}
      </svg>
      {layouts[slug].map((panels,i)=>
        <div key={i} className={i ? "phone-print" : "wide-print"}>
          {panels.map(([x,y,w,h,left,top,size,angle],j)=>
            <div key={j} className="screen-cut" style={{
              left:left/4+'%', top:top/2.5+'%', width:size/4+'%',
              aspectRatio:w+' / '+h, transform:'rotate('+angle+'deg)'
            }}>
              <img alt="" loading="lazy" src={`/previews/${slug}.webp`}
                style={{width:40000/w+'%',height:25000/h+'%',left:-100*x/w+'%',top:-100*y/h+'%'}} />
            </div>)}
        </div>)}
    </div>
  );
}
