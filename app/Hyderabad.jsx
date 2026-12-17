import { useState } from "react";

// A two-ink illustration of the Charminar and a prototype streetlight.
export default function Hyderabad() {
  const [lit, setLit] = useState(true);
  return (
    <figure className="city-print">
      <svg viewBox="0 0 600 500" role="img" aria-label="The Charminar in Hyderabad under a moonlit sky, with a streetlight in the foreground">
        <defs>
          <pattern id="city-dots" width="5" height="5" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.15" fill="#2536f6" />
          </pattern>
          <pattern id="city-lines" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <path d="M0 0V5" stroke="#fdfcf8" strokeWidth="1.6" />
          </pattern>
          <pattern id="city-arches" width="23" height="38" patternUnits="userSpaceOnUse">
            <path d="M3 36V18Q3 8 11.5 5Q20 8 20 18V36Z" fill="#2536f6" />
            <path d="M6 36V18Q6 11 12 9" fill="none" stroke="#111328" strokeWidth="3" />
          </pattern>
          <g id="city-spire" stroke="#111328" strokeWidth="2" fill="#fdfcf8">
            <path d="M0 0v32M-5 20h10" stroke="#fdfcf8" />
            <path d="M-17 67Q-30 48 0 30Q30 48 17 67Z"/>
            <path d="M0 30Q18 50 6 67H17Q30 48 0 30" fill="#2536f6"/>
            <path d="M-16 65H16L25 372H-25Z"/>
            <path d="M1 69H16L25 372H7Z" fill="url(#city-dots)" stroke="none"/>
            <path d="M-10 81v281M-5 81v281M10 81v281" stroke="#2536f6" strokeWidth="1"/>
            {[65,110,158,210].map((y,i)=>(
              <g key={y} transform={`translate(0 ${y}) scale(${1+i*.1} 1)`}>
                <path d="M-22 0H22L16 12H-16Z"/>
                <path d="M-22 4H22M-18 10H18"/>
                <path d="M-13 37V24L-9 18L-5 24V37M-3 37V24L1 18L5 24V37M7 37V24L11 18L15 24V37" fill="#111328" stroke="none"/>
              </g>
            ))}
          </g>
        </defs>
        <path fill="#2536f6" d="M0 0h600v500H0z"/>
        <g className="city-moon">
          <circle cx="356" cy="190" r="142" fill="#fdfcf8"/>
          <circle cx="356" cy="190" r="142" fill="url(#city-dots)" opacity=".22"/>
        </g>
        <g stroke="#fdfcf8" fill="none">
          {[[57,96],[197,46],[120,226],[540,67],[506,252],[51,313],[267,133]].map(([x,y],i)=>(
            <path key={x} transform={`translate(${x} ${y}) scale(${i%2?0.6:1})`} d="M-9 0H9M0-9V9M-4-4L4 4M-4 4L4-4"/>
          ))}
          <path d="M0 278Q135 353 270 290M0 283Q128 375 267 295M456 296Q545 343 600 272"/>
        </g>
        <path fill="#111328" d="M0 339h50v23h35v-18h26v25h65v-39h49v-20h42v134H0zm435 26h62v-18h41v-26h32v-18h30v141H435z"/>
        <path fill="url(#city-lines)" d="M0 350h38v37h92v48H0zm500 16h58v-32h42v104H500z"/>
        <g transform="translate(0 28)">
          <use href="#city-spire" transform="translate(326 76) scale(.78 .88)"/>
          <use href="#city-spire" transform="translate(482 76) scale(.78 .88)"/>
          <path d="M233 182H438L480 210V392H233Z" fill="#111328"/>
          <path d="M435 195L484 221V380H435Z" fill="url(#city-lines)"/>
          <path d="M230 395V179H439V395H411V340Q411 287 334 258Q257 287 257 340V395Z" fill="#fdfcf8" stroke="#111328" strokeWidth="3"/>
          <path d="M232 238H435V395H411V340Q411 287 334 258Q257 287 257 340V395H232Z" fill="url(#city-dots)"/>
          <path d="M235 191H430V227H235Z" fill="url(#city-arches)"/>
          <path d="M226 184H440M226 231H440M226 236H440" stroke="#111328" strokeWidth="4"/>
          <path d="M280 395V341Q280 303 347 274Q396 300 396 341V395Z" fill="#2536f6"/>
          <path d="M293 395V356Q293 324 346 302Q387 324 387 356V395Z" fill="url(#city-lines)"/>
          <circle cx="334" cy="244" r="17" fill="#fdfcf8" stroke="#111328" strokeWidth="3"/>
          <path d="M334 233V244L342 248" stroke="#111328" strokeWidth="2" fill="none"/>
          <use href="#city-spire" x="228" y="23"/>
          <use href="#city-spire" x="438" y="23"/>
        </g>
        <path d="M0 417H600V500H0Z" fill="#111328"/>
        <path d="M0 427H600M0 467L269 423M600 490L389 423M600 448L458 423" stroke="#fdfcf8" strokeWidth="1.6"/>
        <path d="M98 470V166Q98 135 130 135H165" fill="none" stroke="#111328" strokeWidth="11"/>
        <path d="M94 465V167Q94 131 130 131H165" fill="none" stroke="#fdfcf8" strokeWidth="2"/>
        <path d="M87 471L92 370H104L109 471Z" fill="#111328" stroke="#fdfcf8"/>
        <g className="light-beam" opacity={lit?1:0}>
          <path fill="#fdfcf8" opacity=".44" d="M140 152H188L281 456H43Z"/>
          <ellipse cx="162" cy="457" rx="119" ry="13" fill="#fdfcf8"/>
          <ellipse cx="162" cy="457" rx="119" ry="13" fill="url(#city-dots)"/>
        </g>
        <path fill="#111328" d="M134 154L147 134H180L193 154Z"/>
        <path d="M140 154H187" stroke={lit?"#fdfcf8":"#111328"} strokeWidth="5"/>
      </svg>
      <figcaption>
        <span>Hyderabad, India</span>
        <button type="button" aria-label="Streetlight" aria-pressed={lit} onClick={()=>setLit(!lit)}>
          <span className="light-switch" aria-hidden="true"/>Light {lit?"on":"off"}
        </button>
      </figcaption>
    </figure>
  );
}
