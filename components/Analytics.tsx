'use client'
import Script from 'next/script'

// Injeta Meta Pixel e Google Analytics 4 quando os IDs existem (variáveis de ambiente).
// Sem IDs configurados, nada é carregado — seguro para deixar no ar desde já.
// IDs: NEXT_PUBLIC_PIXEL_ID, NEXT_PUBLIC_GA4_ID.
export default function Analytics() {
  const pixel = process.env.NEXT_PUBLIC_PIXEL_ID
  const ga4 = process.env.NEXT_PUBLIC_GA4_ID

  return (
    <>
      {pixel && (
        <>
          <Script id="fb-pixel" strategy="afterInteractive">{`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
            document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init','${pixel}');fbq('track','PageView');
          `}</Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img height="1" width="1" style={{ display: 'none' }} alt=""
              src={`https://www.facebook.com/tr?id=${pixel}&ev=PageView&noscript=1`} />
          </noscript>
        </>
      )}

      {ga4 && (
        <>
          <Script src={`https://www.googletagmanager.com/gtag/js?id=${ga4}`} strategy="afterInteractive" />
          <Script id="ga4" strategy="afterInteractive">{`
            window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}
            gtag('js',new Date());gtag('config','${ga4}');
          `}</Script>
        </>
      )}
    </>
  )
}
