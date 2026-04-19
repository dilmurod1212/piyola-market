export default defineNuxtPlugin(() => {
  // Script qo‘shish (exact copy)
  const script = document.createElement('script')
  script.type = 'text/javascript'
  script.innerHTML = `
    (function(m,e,t,r,i,k,a){
        m[i]=m[i]||function(){(m[i].a=m[i].a||[]).push(arguments)};
        m[i].l=1*new Date();
        for (var j = 0; j < document.scripts.length; j++) {if (document.scripts[j].src === r) { return; }}
        k=e.createElement(t),a=e.getElementsByTagName(t)[0],k.async=1,k.src=r,a.parentNode.insertBefore(k,a)
    })(window, document,'script','https://mc.yandex.ru/metrika/tag.js?id=108432340', 'ym');

    ym(108432340, 'init', {
      ssr:true,
      webvisor:true,
      clickmap:true,
      ecommerce:"dataLayer",
      referrer: document.referrer,
      url: location.href,
      accurateTrackBounce:true,
      trackLinks:true
    });
  `
  document.head.appendChild(script)

  // noscript fallback (exact copy)
  const noscript = document.createElement('noscript')
  noscript.innerHTML = `
    <div>
      <img src="https://mc.yandex.ru/watch/108432340" style="position:absolute; left:-9999px;" alt="" />
    </div>
  `
  document.body.appendChild(noscript)
})
