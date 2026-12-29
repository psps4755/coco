/* Small things several pages share. */
(function (root) {
  const shortDate = (key) => { const [, m, d] = key.split('-').map(Number); return `${m}월 ${d}일` }
  root.Coco = { ...root.Coco, pages: { shortDate } }
})(window)
