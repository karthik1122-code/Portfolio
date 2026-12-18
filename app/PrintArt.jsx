// Original vector backplates. The interactive foreground always uses the real product.
export default function PrintArt({ slug }) {
  const blue = "#2536f6", ink = "#101117", paper = "#fdfcf8";
  const marks = (count, render) => Array.from({ length: count }, (_, i) => render(i));
  function print() {
    switch (slug) {
      case "documind":
        return <>
          <rect width="900" height="600" fill={blue}/>
          {marks(3, i => <g key={i} transform={`rotate(${-13+i*6} 450 300)`}>
            <rect x="105" y="103" width="690" height="394" fill={["#849aff","#cdd7ff",paper][i]} stroke={ink}/>
            <path d={`M${134+i*93} 103v-44h84v44`} fill={["#ff98c1","#fdff87","#faf9f5"][i]} stroke={ink}/>
          </g>)}
        </>;
      case "agentgate":
        return <>
          <rect width="900" height="600" fill={ink}/>
          <g transform="rotate(-32 450 300)">
            {marks(19,i=><rect key={i} x={i*62-120} y="-220" width="40" height="1100"
              fill={i===10?"#46eca2":blue}/>)}
          </g>
          <rect x="55" y="76" width="790" height="448" stroke="#9bb1ff" fill={ink}/>
          {marks(4,i=><path key={i} d="M44 76h22M55 65v22" stroke={paper} strokeWidth="3"
            transform={`translate(${i%2*790} ${i>1?448:0})`}/>)}
        </>;
      case "recoverflow":
        return <>
          <rect width="900" height="600" fill="#e7f799"/>
          <g fill="none" transform="rotate(-21 450 300)">
            {marks(16,i=><rect key={i} x={-80+i*13} y={42+i*13} width={1060-i*26} height={516-i*26}
              rx={258-i*13} stroke={blue} strokeWidth={3+i*.45}/>)}
          </g>
        </>;
      case "cognispace":
        return <>
          <rect width="900" height="600" fill="#c9c4ff"/>
          {marks(10,i=><path key={i} d="M-120 170 352 -70 1040 140 545 422Z"
            transform={`translate(0 ${i*56-180})`} stroke="#4943bd" strokeWidth="2"
            fill={i===4||i===8?blue:"#dcdafa"}/>)}
        </>;
      case "tinygpt":
        return <>
          <rect width="900" height="600" fill="#101331"/>
          <circle cx="190" cy="152" r="120" fill={blue}/>
          {marks(26,i=><path key={i} d="M-80 170 Q175 -90 470 310 T1010 355"
            transform={`translate(0 ${i*11})`} fill="none" stroke="#93baff" strokeWidth="2"/>)}
          {[[688,88],[758,134],[118,477],[600,65]].map(([x,y])=><path key={x} d="M0 -26Q1 0 21 0Q1 1 0 26Q-1 1 -21 0Q-1 0 0 -26" fill={paper} transform={`translate(${x} ${y})`}/>)}
        </>;
      case "evalkit":
        return <>
          <rect width="900" height="600" fill="#bddeff"/>
          {marks(32,i=>{
            const h=70+Math.round(500*Math.exp(-(((i-19)/7)**2)));
            return <rect key={i} x={i*29} y={600-h} width="25" height={h} fill={i===19?ink:blue}/>;
          })}
          <path d="M0 86H900" stroke={ink} strokeWidth="2" strokeDasharray="8 7"/>
        </>;
      case "kvstore":
        return <>
          <rect width="900" height="600" fill={blue}/>
          <g transform="rotate(-5 450 300)">
            <rect x="55" y="-80" width="790" height="770" fill="#eeeadd"/>
            <path d="M105 -80V700M795 -80V700" stroke={ink} strokeDasharray="6 5"/>
            {marks(17,i=><g key={i} fill={blue}><circle cx="80" cy={i*44-50} r="10"/><circle cx="820" cy={i*44-50} r="10"/></g>)}
            {marks(24,i=><path key={i} d={`M108 ${i*30-50}h684`} stroke="#b6c4d7"/>)}
          </g>
        </>;
      case "nanoscope":
        return <>
          <rect width="900" height="600" fill="#15152c"/>
          {marks(40,i=><ellipse key={i} cx="450" cy="300" rx="468" ry="122" fill="none"
            stroke={i%6===0?"#9eebff":"#5866ff"} strokeWidth="2" transform={`rotate(${i*4.5} 450 300)`}/>)}
          <circle cx="115" cy="107" r="14" fill="#a2ffef"/><circle cx="769" cy="508" r="10" fill={paper}/>
        </>;
      default: return null;
    }
  }
  return <svg className="print-art" viewBox="0 0 900 600" aria-hidden="true">{print()}</svg>;
}
