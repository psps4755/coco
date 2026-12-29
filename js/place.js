/* Tells a newcomer where the app is best opened, before any records are made in a place where they could get lost. */
(function (root, factory) {
  const api = factory()
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; return }
  const note = document.getElementById('welcome-note')
  const advice = api.advice({ agent: navigator.userAgent, isIPad: /Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1, installed: navigator.standalone === true })
  if (!note || !advice) return
  note.textContent = advice
  document.getElementById('welcome').classList.add('advised')
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const INSIDE_APP = /KAKAOTALK|NAVER\(inapp|Instagram|FBAN|FBAV|\bLine\//i
  const OTHER_BROWSER = '지금은 다른 앱 안에서 열려 있어요. 메뉴에서 Safari나 Chrome으로 연 다음 시작해 주세요.'
  const HOME_SCREEN = '공유 버튼에서 "홈 화면에 추가"를 누르고 그 아이콘으로 시작하세요. 브라우저에서는 오래 안 열면 기록이 지워질 수 있어요.'

  /* Apps like KakaoTalk keep their own records apart from the browser. Safari clears a site that is not visited
     for a week, and does not share its records with the app on the home screen. */
  function advice({ agent, isIPad, installed }) {
    if (installed) return null
    if (INSIDE_APP.test(agent)) return OTHER_BROWSER
    return isIPad || /iP(hone|ad|od)/.test(agent) ? HOME_SCREEN : null
  }

  return { advice, OTHER_BROWSER, HOME_SCREEN }
})
