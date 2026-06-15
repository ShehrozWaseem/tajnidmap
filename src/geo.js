export function extractFSA(address) {
  const m = address?.match(/[A-Z]\d[A-Z]\s?\d[A-Z]\d/i)
  return m ? m[0].replace(/\s/, '').slice(0, 3).toUpperCase() : null
}

export function nnSort(pts) {
  if (pts.length <= 2) return [...pts]
  const rem = [...pts]
  const res = [rem.splice(0, 1)[0]]
  while (rem.length) {
    const last = res[res.length - 1]
    let bi = 0, bd = Infinity
    rem.forEach((p, i) => {
      const d = Math.hypot(+p.lat - +last.lat, +p.lng - +last.lng)
      if (d < bd) { bd = d; bi = i }
    })
    res.push(rem.splice(bi, 1)[0])
  }
  return res
}
