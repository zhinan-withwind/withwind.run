// 分享長圖沿用手機稿的 1080 px 畫布和 72 px 頁邊距，先排完全文再確定高度。
window.reportPNG = async function ({title, number, date, chart, rows, logo}) {
  await Promise.all([document.fonts.ready, logo.decode()])
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  const hei = '"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif'
  const green = '#00665B', ink = '#171D23', grey = '#535E67'
  const draw = []
  let y = 72

  function rule() {
    const top = y
    draw.push(() => {
      ctx.fillStyle = '#D6E0DE'
      ctx.fillRect(72, top, 936, 2)
    })
  }

  const segmenter = Intl.Segmenter && new Intl.Segmenter('zh')
  function text(value, font, height, color) {
    ctx.font = font
    function line(str) {
      const middle = y + height / 2
      draw.push(() => {
        ctx.font = font
        ctx.fillStyle = color
        ctx.fillText(str, 72, middle, 936)
      })
      y += height
    }
    for (const paragraph of String(value).split(/\r\n?|\n/)) {
      const chars = segmenter ? Array.from(segmenter.segment(paragraph), c => c.segment) : [...paragraph]
      let buffer = ''
      for (let i = 0; i < chars.length; i++) {
        const next = chars[i + 1] || ''
        const pair = /^[，。！？；：、）》】”’…,.!?]/.test(next) || /^[（《【“‘]/.test(chars[i])
        if (buffer && ctx.measureText(buffer + chars[i] + (pair ? next : '')).width > 936) {
          line(buffer)
          buffer = ''
        }
        buffer += chars[i]
      }
      line(buffer)
    }
  }

  const logoH = 492 * logo.naturalHeight / logo.naturalWidth
  draw.push(() => {
    ctx.drawImage(logo, 72, 72, 492, logoH)
    ctx.fillStyle = '#956021'
    ctx.font = '500 42px ' + hei
    ctx.textAlign = 'right'
    ctx.fillText('教練工具箱　/　' + number, 1008, 72 + logoH / 2)
    ctx.textAlign = 'left'
  })
  y += logoH + 42
  rule()
  y += 48
  text(title, '600 72px ' + hei, 96, green)
  y += 12
  text(date, '42px ' + hei, 60, grey)

  if (chart) {
    const svg = new DOMParser().parseFromString(chart, 'text/html').querySelector('svg')
    const box = svg.viewBox.baseVal
    const width = Math.min(936, 1730 * box.width / box.height)
    const height = width * box.height / box.width
    svg.setAttribute('width', width)
    svg.setAttribute('height', height)
    const img = new Image()
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(svg))
    await img.decode()
    const top = y + 36
    draw.push(() => ctx.drawImage(img, (1080 - width) / 2, top, width, height))
    y = top + height
  }

  for (const [heading, body] of rows) {
    y += 42
    rule()
    y += 36
    text(heading, '600 42px ' + hei, 60, '#233C42')
    y += 12
    text(body, '48px ' + hei, 72, ink)
  }
  y += 72
  // 超長記錄按比例縮放整張圖，避免超出手機畫布上限。
  const scale = Math.min(1, 15000 / y)
  canvas.width = Math.ceil(1080 * scale)
  canvas.height = Math.ceil(y * scale)
  ctx.fillStyle = '#FFFFFF'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.scale(scale, scale)
  ctx.textBaseline = 'middle'
  draw.forEach(paint => paint())
  return new Promise((resolve, reject) => canvas.toBlob(blob =>
    blob ? resolve(blob) : reject(new Error('圖片生成失敗，請嘗試列印報告。')), 'image/png'))
}
