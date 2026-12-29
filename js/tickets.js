/* The tickets, in the order of the trip: where they go, who waits there and what has to be done.
   day is the earliest day each one can be won. Days in a row are what counts: first ever longer streaks,
   later weeks in a row, which add up, so that one missed day costs a week and not the whole trip.
   hidden tickets keep their city a secret until they are won: the book shows only the hint. They fill the longer gaps after day 27.
   short fits under a bar of the home card; color is the band on the boarding pass. */
(function (root, factory) {
  const api = factory()
  if (typeof module !== 'undefined' && module.exports) module.exports = api
  else root.Coco = { ...(root.Coco || {}), tickets: api }
})(typeof window !== 'undefined' ? window : globalThis, function () {
  const streak = (goal) => ({ type: 'streak', goal })
  const passes = (goal) => ({ type: 'passes', goal })
  const weeks = (goal) => ({ type: 'weeks', goal })
  const perfects = (goal) => ({ type: 'perfects', goal })
  const perfectRun = (goal) => ({ type: 'perfectRun', goal })
  const photos = (goal) => ({ type: 'photos', goal })
  const total = (item, goal) => ({ type: 'total', item, goal })

  return [
    { id: 'busan', name: '부산', short: '부산', city: 'BUSAN', country: 'KOREA', from: 'GMP', code: 'PUS', region: 'korea', coco: '갈매기 코코', color: '#24618f', day: 1, needs: [passes(1)] },
    { id: 'jeju', name: '제주도', short: '제주', city: 'JEJU', country: 'KOREA', from: 'GMP', code: 'CJU', region: 'korea', coco: '해녀 코코', color: '#b8561a', day: 3, needs: [streak(3), total('stp', 3)] },
    { id: 'fukuoka', name: '후쿠오카', short: '후쿠오카', city: 'FUKUOKA', country: 'JAPAN', from: 'ICN', code: 'FUK', region: 'japan', coco: '라멘 코코', color: '#9c3a34', day: 5, needs: [streak(5), total('exercise', 4)] },
    { id: 'osaka', name: '오사카', short: '오사카', city: 'OSAKA', country: 'JAPAN', from: 'ICN', code: 'KIX', region: 'japan', coco: '타코야키 코코', color: '#7a4526', day: 7, needs: [streak(7), total('read', 7)] },
    { id: 'danang', name: '다낭', short: '다낭', city: 'DA NANG', country: 'VIETNAM', from: 'ICN', code: 'DAD', region: 'asia', coco: '논라 코코', color: '#8a6512', day: 10, needs: [streak(10), total('audio', 8)] },
    { id: 'taipei', name: '타이베이', short: '타이베이', city: 'TAIPEI', country: 'TAIWAN', from: 'ICN', code: 'TPE', region: 'asia', coco: '버블티 코코', color: '#2c6b5c', day: 14, needs: [streak(14), total('customer', 10)] },
    { id: 'sapporo', name: '삿포로', short: '삿포로', city: 'SAPPORO', country: 'JAPAN', from: 'ICN', code: 'CTS', region: 'japan', coco: '눈사람 코코', color: '#46699f', day: 17, needs: [perfectRun(3), total('read', 17)] },
    { id: 'bangkok', name: '방콕', short: '방콕', city: 'BANGKOK', country: 'THAILAND', from: 'ICN', code: 'BKK', region: 'asia', coco: '망고 코코', color: '#94591a', day: 21, needs: [streak(21), total('stp', 15)] },
    { id: 'phuquoc', name: '푸꾸옥', short: '푸꾸옥', city: 'PHU QUOC', country: 'VIETNAM', from: 'ICN', code: 'PQC', region: 'asia', coco: '스노클링 코코', color: '#13706f', day: 24, needs: [weeks(3), total('product', 24)] },
    { id: 'singapore', name: '싱가포르', short: '싱가포르', city: 'SINGAPORE', country: 'SINGAPORE', from: 'ICN', code: 'SIN', region: 'asia', coco: '머라이언 코코', color: '#6d4488', day: 28, needs: [weeks(4), total('ecom', 20)] },
    { id: 'sydney', name: '시드니', short: '시드니', city: 'SYDNEY', country: 'AUSTRALIA', from: 'ICN', code: 'SYD', region: 'far', coco: '코알라 코코', color: '#2a6a9c', day: 35, needs: [weeks(5), total('audio', 30)] },
    { id: 'paris', name: '파리', short: '파리', city: 'PARIS', country: 'FRANCE', from: 'ICN', code: 'CDG', region: 'far', coco: '화가 코코', color: '#2b3f63', day: 42, needs: [weeks(6), total('meeting', 30)] },
    { id: 'london', name: '런던', short: '런던', city: 'LONDON', country: 'U.K.', from: 'ICN', code: 'LHR', region: 'far', coco: '근위병 코코', color: '#98262f', day: 50, needs: [streak(30), total('read', 50)] },
    { id: 'newyork', name: '뉴욕', short: '뉴욕', city: 'NEW YORK', country: 'U.S.A.', from: 'ICN', code: 'JFK', region: 'far', coco: '여신상 코코', color: '#2d6657', day: 56, needs: [weeks(8), perfects(30)] },
    { id: 'cairo', name: '카이로', short: '카이로', city: 'CAIRO', country: 'EGYPT', from: 'ICN', code: 'CAI', region: 'far', coco: '파라오 코코', color: '#94621c', day: 70, needs: [weeks(10), total('trust', 55)] },
    { id: 'iceland', name: '아이슬란드', short: '아이슬란드', city: 'REYKJAVIK', country: 'ICELAND', from: 'ICN', code: 'KEF', region: 'far', coco: '오로라 코코', color: '#2c5a78', day: 77, needs: [weeks(11), perfects(45)] },
    { id: 'world', name: '세계일주', short: '세계', city: 'WORLD TOUR', country: '90 DAYS', from: 'ICN', code: 'RTW', region: 'far', coco: '황금 코코', color: '#8b650f', day: 90, needs: [passes(90), streak(30)] },
    { id: 'hawaii', name: '하와이', short: '하와이', city: 'HAWAII', country: 'U.S.A.', from: 'ICN', code: 'HNL', region: 'hidden', coco: '서퍼 코코', color: '#b8453f', day: 30, hidden: true, hint: ['땀 흘린 날이', '쌓이면', '파도가 보여요'], needs: [total('exercise', 30)] },
    { id: 'santa', name: '산타마을', short: '산타', city: 'ROVANIEMI', country: 'FINLAND', from: 'ICN', code: 'RVN', region: 'hidden', coco: '산타 코코', color: '#a3262e', day: 42, hidden: true, hint: ['완벽한 날이', '이어지면', '종소리가 들려요'], needs: [perfectRun(7), weeks(6)] },
    { id: 'moon', name: '달나라', short: '달나라', city: 'THE MOON', country: 'SPACE', from: 'ICN', code: 'LUN', region: 'hidden', coco: '우주인 코코', color: '#39406e', day: 30, hidden: true, hint: ['사진을 모으면', '로켓이', '떠올라요'], needs: [photos(30)] },
  ]
})
