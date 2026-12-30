import { useId } from 'react'

export default function BodyVisualizer({ gender = 'male', bmi = 24, bodyType = 'mesomorph', target = false }) {
  const id = useId().replaceAll(':', '')
  const build = Math.max(-6, Math.min(11, (bmi - 23) * 0.75))
  const shoulderAdjustment = { mesomorph: 4, ectomorph: -3 }[bodyType] ?? 1
  const waistAdjustment = { endomorph: 5, ectomorph: -2 }[bodyType] ?? 0
  const shoulder = (gender === 'male' ? 42 : 36) + shoulderAdjustment + build * .3
  const waist = (gender === 'male' ? 24 : 21) + waistAdjustment + build * .8
  const hip = (gender === 'male' ? 28 : 31) + build * .55
  const arm = 8.5 + Math.max(-1, build * .25) + (bodyType === 'mesomorph' ? 1 : 0)
  const leg = 15 + Math.max(-2, build * .4)
  const torso = gender === 'female' ? 163 : 169
  const light = target ? '#c1ffe0' : '#c1d9cb'
  const mid = target ? '#70cba6' : '#839f90'
  const dark = target ? '#347965' : '#405a4f'
  const fill = `url(#body-${id})`
  return <svg viewBox="0 0 200 330" role="img" aria-label={`${target ? 'Target' : 'Current'} illustrative body silhouette`} className="body-svg">
    <defs>
      <linearGradient id={`body-${id}`} x1="0" x2="1" y1=".1" y2=".8"><stop stopColor={light} /><stop offset=".48" stopColor={mid} /><stop offset="1" stopColor={dark} /></linearGradient>
      <radialGradient id={`halo-${id}`}><stop stopColor={mid} stopOpacity=".22" /><stop offset="1" stopColor={mid} stopOpacity="0" /></radialGradient>
    </defs>
    <ellipse cx="100" cy="158" rx="85" ry="155" fill={`url(#halo-${id})`} />
    <path d="M25 35h8 M25 35v8 M175 35h-8 M175 35v8 M25 292h8 M25 292v-8 M175 292h-8 M175 292v-8" fill="none" stroke={mid} opacity=".35" strokeWidth="1" />
    <ellipse cx="100" cy="310" rx="49" ry="4" fill={light} opacity=".13" />
    <path d="M100 14 C111 14 119 22 119 34 C119 46 112 56 105 58 L105 66 L95 66 L95 58 C88 56 81 46 81 34 C81 22 89 14 100 14 Z" fill={fill} />
    <path d={`M94 61 Q85 66 ${100 - shoulder} 75 Q${100 - shoulder - 4} 80 ${100 - shoulder + 1} 96 L${100 - waist - 3} 123 Q${100 - waist - 2} 138 ${100 - waist} 145 Q${100 - hip} 155 ${100 - hip} ${torso} Q${100 - hip + 3} 181 100 184 Q${100 + hip - 3} 181 ${100 + hip} ${torso} Q${100 + hip} 155 ${100 + waist} 145 Q${100 + waist + 2} 138 ${100 + waist + 3} 123 L${100 + shoulder - 1} 96 Q${100 + shoulder + 4} 80 ${100 + shoulder} 75 Q115 66 106 61 Q100 66 94 61 Z`} fill={fill} stroke={light} strokeOpacity=".25" strokeWidth="1" />
    <path d={`M${100 - shoulder + 2} 77 Q${100 - shoulder - arm} 80 ${100 - shoulder - arm - 3} 103 L${100 - shoulder - arm - 10} 146 Q${100 - shoulder - arm - 13} 158 ${100 - shoulder - arm - 17} 168 Q${100 - shoulder - arm - 20} 179 ${100 - shoulder - arm - 15} 181 Q${100 - shoulder - arm - 9} 183 ${100 - shoulder - arm - 5} 172 L${100 - shoulder - 1} 139 L${100 - shoulder + 10} 104 Z M${100 + shoulder - 2} 77 Q${100 + shoulder + arm} 80 ${100 + shoulder + arm + 3} 103 L${100 + shoulder + arm + 10} 146 Q${100 + shoulder + arm + 13} 158 ${100 + shoulder + arm + 17} 168 Q${100 + shoulder + arm + 20} 179 ${100 + shoulder + arm + 15} 181 Q${100 + shoulder + arm + 9} 183 ${100 + shoulder + arm + 5} 172 L${100 + shoulder + 1} 139 L${100 + shoulder - 10} 104 Z`} fill={fill} />
    <path d={`M${100 - hip} ${torso - 3} Q${100 - hip - 2} 192 ${100 - leg - 7} 221 Q${100 - leg - 6} 238 ${100 - leg - 5} 251 L${100 - leg - 5} 290 Q${100 - leg - 7} 298 ${100 - leg - 12} 302 Q${100 - leg - 17} 307 ${100 - leg - 5} 308 L${100 - leg + 5} 308 Q${100 - leg + 10} 307 ${100 - leg + 8} 302 L${100 - leg + 7} 292 Q${100 - leg + 10} 264 ${100 - leg + 9} 250 L96 204 L100 190 L104 204 L${100 + leg - 9} 250 Q${100 + leg - 10} 264 ${100 + leg - 7} 292 L${100 + leg - 8} 302 Q${100 + leg - 10} 307 ${100 + leg - 5} 308 L${100 + leg + 5} 308 Q${100 + leg + 17} 307 ${100 + leg + 12} 302 Q${100 + leg + 7} 298 ${100 + leg + 5} 290 L${100 + leg + 5} 251 Q${100 + leg + 6} 238 ${100 + leg + 7} 221 Q${100 + hip + 2} 192 ${100 + hip} ${torso - 3} Z`} fill={fill} />
    <g fill="none" stroke="#173c2c" strokeOpacity=".2" strokeWidth="1.2"><path d="M85 70 Q100 79 115 70 M80 102 Q100 111 120 102 M100 112 L100 145 M85 149 Q100 155 115 149" /><path d="M82 187 Q78 209 82 227 M118 187 Q122 209 118 227 M83 252 Q86 272 83 288 M117 252 Q114 272 117 288" /></g>
  </svg>
}
