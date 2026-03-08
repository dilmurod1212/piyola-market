// plugins/yandex-metrika.client.ts
export default defineNuxtPlugin(() => {
  function initMetrika() {
    // Original Yandex Metrika script — aynan shu holda
    ;(function (m: any, e: any, t: any, r: any, i: any, k?: any, a?: any) {
      m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments) }
      m[i].l = 1 * (new Date() as any)
      for (let j = 0; j < e.scripts.length; j++) { if (e.scripts[j].src === r) { return } }
      k = e.createElement(t), a = e.getElementsByTagName(t)[0], k.async = 1, k.src = r, a.parentNode.insertBefore(k, a)
    })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js?id=107053930', 'ym')

    window.ym(107053930, 'init', {
      ssr: true,
      webvisor: true,
      clickmap: true,
      ecommerce: 'dataLayer',
      referrer: document.referrer,
      url: location.href,
      accurateTrackBounce: true,
      trackLinks: true
    })
  }

  if (document.readyState === 'complete') {
    setTimeout(initMetrika, 3000)
  } else {
    window.addEventListener('load', () => {
      setTimeout(initMetrika, 3000)
    })
  }
})
