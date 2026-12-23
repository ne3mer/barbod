import Script from "next/script";
import { getAnalyticsConfig } from "@/lib/seo/config";

/**
 * Renders optional Google Analytics 4 and/or Google Tag Manager scripts
 * strictly when valid IDs are configured via environment variables.
 * Uses `afterInteractive` to protect LCP and INP.
 */
export function AnalyticsScripts() {
  const { gaMeasurementId, gtmId } = getAnalyticsConfig();

  if (!gaMeasurementId && !gtmId) {
    return null;
  }

  return (
    <>
      {gtmId && (
        <Script
          id="gtm-loader"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer',${JSON.stringify(gtmId)});`,
          }}
        />
      )}

      {gaMeasurementId && !gtmId && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaMeasurementId)}`}
            strategy="afterInteractive"
          />
          <Script
            id="ga4-config"
            strategy="afterInteractive"
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', ${JSON.stringify(gaMeasurementId)}, { anonymize_ip: true });`,
            }}
          />
        </>
      )}
    </>
  );
}
