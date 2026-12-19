export function Wave() {
  return <svg className="signal-wave" aria-hidden="true" viewBox="0 0 960 180" fill="none" preserveAspectRatio="none">
    {Array.from({length: 37}, (_, i) => (
      <path key={i} stroke={i%9===0?"#99aeff":"#4157ff"} strokeWidth=".9"
        d={`M0 90 C180 ${90+i*2} 240 ${-45+i*6} 420 90 S640 ${240-i*7} 750 90 S870 ${-30+i*5} 960 90`} />
    ))}
  </svg>;
}
