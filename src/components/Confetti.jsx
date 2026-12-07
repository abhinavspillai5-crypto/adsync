import { useLayoutEffect, useRef } from 'react'

// The 25 pieces of the Figma "Confetti container" (1288×744.706), geometry and colours as exported.
const CONFETTI = [
  ['rect', { width: 10.5703, height: 23.074, transform: 'matrix(0.216374 -0.976311 0.989406 0.145174 0 179.659)', fill: '#FF8FB1', fillOpacity: 0.9 }],
  ['ellipse', { cx: 3.37828, cy: 4.02023, rx: 3.37828, ry: 4.02023, transform: 'matrix(0.333381 -0.942792 0.973673 0.227947 1182.15 135.698)', fill: '#8E8BFF', fillOpacity: 0.9 }],
  ['rect', { width: 12.2501, height: 27.0994, transform: 'matrix(0.00559419 -0.999984 0.999993 0.00370371 839.258 12.6161)', fill: '#FFB020', fillOpacity: 0.9 }],
  ['rect', { width: 11.3804, height: 25.1586, transform: 'matrix(0.0491729 -0.99879 0.999469 0.0325774 65.8173 420.14)', fill: '#A78BFA', fillOpacity: 0.9 }],
  ['rect', { width: 7.68184, height: 11.9175, transform: 'matrix(0.951197 -0.308585 0.440026 0.897985 1275.45 227.011)', fill: '#FF7A00', fillOpacity: 0.9 }],
  ['rect', { width: 13.7316, height: 30.0602, transform: 'matrix(-0.192239 -0.981348 0.991695 -0.128616 114.077 94.8544)', fill: 'white', fillOpacity: 0.9 }],
  ['ellipse', { cx: 4.15357, cy: 5.04276, rx: 4.15357, ry: 5.04276, transform: 'matrix(0.207294 -0.978279 0.990303 0.138927 85.0345 743.306)', fill: '#FF8FB1', fillOpacity: 0.9 }],
  ['rect', { width: 11.7932, height: 20.6192, transform: 'matrix(-0.817475 -0.575965 0.728748 -0.684782 332.802 31.0986)', fill: '#8E8BFF', fillOpacity: 0.9 }],
  ['ellipse', { cx: 4.99653, cy: 5.90664, rx: 4.99653, ry: 5.90664, transform: 'matrix(0.364903 -0.931045 0.967945 0.251162 186.697 452.489)', fill: '#A78BFA', fillOpacity: 0.9 }],
  ['ellipse', { cx: 5.64573, cy: 6.86813, rx: 5.64573, ry: 6.86813, transform: 'matrix(0.189688 -0.981844 0.991919 0.126873 31.7964 47.9657)', fill: '#FF7A00', fillOpacity: 0.9 }],
  ['rect', { width: 6.69632, height: 13.6354, transform: 'matrix(-0.521484 -0.853261 0.92699 -0.375086 459.591 157.663)', fill: 'white', fillOpacity: 0.9 }],
  ['ellipse', { cx: 4.33958, cy: 5.25172, rx: 4.33958, ry: 5.25172, transform: 'matrix(0.232545 -0.972586 0.987702 0.156351 499.85 371.026)', fill: '#FF8FB1', fillOpacity: 0.9 }],
  ['ellipse', { cx: 5.4265, cy: 5.33516, rx: 5.4265, ry: 5.33516, transform: 'matrix(0.800631 -0.599158 0.748972 0.662602 501.477 57.6122)', fill: '#8E8BFF', fillOpacity: 0.9 }],
  ['ellipse', { cx: 4.19715, cy: 3.69027, rx: 4.19715, ry: 3.69027, transform: 'matrix(-0.932295 -0.361699 0.505587 -0.862776 239.836 178.233)', fill: '#FFB020', fillOpacity: 0.9 }],
  ['ellipse', { cx: 7.01204, cy: 7.98589, rx: 7.01204, ry: 7.98589, transform: 'matrix(-0.50152 -0.865146 0.933603 -0.358309 1153.54 562.247)', fill: '#A78BFA', fillOpacity: 0.9 }],
  ['ellipse', { cx: 3.54485, cy: 3.39162, rx: 3.54485, ry: 3.39162, transform: 'matrix(0.837472 -0.54648 0.701966 0.712211 322.347 80.0341)', fill: '#FF7A00', fillOpacity: 0.9 }],
  ['rect', { width: 14.0733, height: 20.7749, transform: 'matrix(-0.993779 -0.111367 0.166892 -0.985975 962.826 58.2489)', fill: 'white', fillOpacity: 0.9 }],
  ['rect', { width: 10.7687, height: 16.2915, transform: 'matrix(0.973522 -0.228594 0.334267 0.942478 728.269 329.489)', fill: '#FF8FB1', fillOpacity: 0.9 }],
  ['ellipse', { cx: 4.8366, cy: 5.92053, rx: 4.8366, ry: 5.92053, transform: 'matrix(0.11891 -0.992905 0.996872 0.0790396 1171.99 135.235)', fill: '#8E8BFF', fillOpacity: 0.9 }],
  ['rect', { width: 15.1578, height: 22.2555, transform: 'matrix(0.998053 -0.0623722 0.0939755 0.995575 1209.07 57.7099)', fill: '#FFB020', fillOpacity: 0.9 }],
  ['rect', { width: 13.9365, height: 21.815, transform: 'matrix(-0.942865 -0.333174 0.470864 -0.882206 901.622 496.081)', fill: '#A78BFA', fillOpacity: 0.9 }],
  ['rect', { width: 15.3694, height: 23.1321, transform: 'matrix(0.977895 -0.209096 0.307336 0.951601 82.3795 3.2138)', fill: '#FF7A00', fillOpacity: 0.9 }],
  ['rect', { width: 12.2306, height: 19.4351, transform: 'matrix(0.928305 -0.371819 0.517629 0.855605 1107.6 196.614)', fill: 'white', fillOpacity: 0.9 }],
  ['rect', { width: 7.83222, height: 11.6668, transform: 'matrix(0.986486 -0.163846 0.24333 0.969944 254.108 365.358)', fill: '#FF8FB1', fillOpacity: 0.9 }],
  ['rect', { width: 9.35198, height: 14.7274, transform: 'matrix(0.937108 -0.349041 0.49032 0.871543 279.631 183.97)', fill: '#8E8BFF', fillOpacity: 0.9 }],
]

// The Figma confetti, drawn inline so each piece can burst out from the success badge and
// land on its place in the design. Static (exactly the old image) when motion is off.
export default function Confetti() {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const svg = ref.current
    const badge = svg?.parentElement?.querySelector('.badge__check')
    const ctm = svg?.getScreenCTM?.()
    if (!badge || !ctm) return
    // the badge centre in the SVG's own (stretched) user space
    const r = badge.getBoundingClientRect()
    const o = new DOMPoint(r.left + r.width / 2, r.top + r.height / 2).matrixTransform(ctm.inverse())
    svg.querySelectorAll('.cf').forEach((g) => {
      const b = g.getBBox()
      g.style.setProperty('--sx', `${(o.x - (b.x + b.width / 2)).toFixed(1)}px`)
      g.style.setProperty('--sy', `${(o.y - (b.y + b.height / 2)).toFixed(1)}px`)
    })
  }, [])

  return (
    <svg
      ref={ref} className="confetti" aria-hidden="true" focusable="false"
      viewBox="0 0 1288 744.706" preserveAspectRatio="none" overflow="visible" fill="none"
    >
      {CONFETTI.map(([Tag, attrs], i) => (
        <g key={i} className="cf" style={{ '--i': i, '--spin': `${(i % 2 ? 1 : -1) * (180 + (i * 47) % 200)}deg` }}>
          <Tag {...attrs} />
        </g>
      ))}
    </svg>
  )
}
