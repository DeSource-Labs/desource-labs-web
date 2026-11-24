import { defineNuxtConfig, type NuxtConfig } from 'nuxt/config';
import { firefoxViewportBootstrap } from './app/lib/firefox-viewport';
import { meta } from './shared/utils/meta';
import { socialMedia } from './shared/utils/consts';

// https://nuxt.com/docs/api/configuration/nuxt-config
const config: NuxtConfig = defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: false },
  css: ['~/assets/styles/index.css', '@egjs/vue3-flicking/dist/flicking.css'],
  modules: ['@nuxt/image', '@nuxtjs/sitemap', 'nuxt-calendly', '@pinia/nuxt', '@minihog/nuxt'],
  minihog: {
    key: process.env.VITE_POSTHOG_PK || '',
    host: 'https://eu.i.posthog.com',
    proxyPath: '/api/_ph',
    start: 'idle',
    browser: { pageviews: true, autocapture: true, rageclick: true },
    webVitals: true,
    heatmaps: true,
    replay: true,
    consoleRecording: true,
    networkTiming: true,
    client: { personProfiles: 'identified_only', migratePostHog: true },
  },
  site: {
    url: meta.url,
    name: 'DeSource Labs',
  },
  sitemap: {
    zeroRuntime: true,
  },

  vite: {
    optimizeDeps: {
      include: [
        '@egjs/vue3-flicking',
        '@vueuse/core',
        '@egjs/flicking-plugins',
      ],
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (/[\\/]node_modules[\\/]@egjs[\\/](vue3-flicking|flicking-plugins)[\\/]/.test(id)) {
              return 'flicking';
            }
          }
        }
      }
    }
  },

  nitro: {
    compressPublicAssets: true,
    publicAssets: [
      {
        dir: 'public/video',
        maxAge: 31536000,
      },
    ],
    routeRules: {
      '/video/**': {
        headers: {
          'Cache-Control': 'public, max-age=31536000, immutable'
        }
      }
    },
  },

  app: {
    head: {
      htmlAttrs: {
        lang: 'en',
      },
      charset: 'utf-8',
      viewport: 'width=device-width, initial-scale=1',
      title: meta.title,
      link: [
        { rel: 'canonical', href: meta.url },
        { rel: 'icon', href: '/favicon.ico', sizes: '32x32' },
        { rel: 'icon', href: '/logo/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
        { rel: 'icon', href: '/logo/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
        { rel: 'apple-touch-icon', href: '/logo/apple-touch-icon.png', sizes: '180x180' },
        { rel: 'manifest', href: '/site.webmanifest' },
        // Font preloading for performance
        { rel: 'preload', href: '/fonts/nunito.woff2', as: 'font', type: 'font/woff2', crossorigin: 'anonymous' },
        // Lightweight warm-up for outbound Calendly links
        { rel: 'dns-prefetch', href: 'https://calendly.com' },
      ],
      meta: [
        { name: 'description', content: meta.description },
        { name: 'keywords', content: meta.keywords },
        { name: 'twitter:title', content: meta.title },
        { name: 'twitter:description', content: meta.description },
        { name: 'twitter:image', content: meta.ogImage },
        { name: 'twitter:image:alt', content: meta.title },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:site', content: meta.x },
        { name: 'theme-color', content: '#000000' },
        { name: 'color-scheme', content: 'dark' },
        { property: 'og:title', content: meta.title },
        { property: 'og:description', content: meta.description },
        { property: 'og:url', content: meta.url },
        { property: 'og:image', content: meta.ogImage },
        { property: 'og:image:type', content: 'image/jpeg' },
        { property: 'og:image:secure_url', content: meta.ogImage },
        { property: 'og:image:alt', content: meta.title },
        { property: 'og:image:width', content: meta.ogImageWidth },
        { property: 'og:image:height', content: meta.ogImageHeight },
        { property: 'og:site_name', content: meta.name },
        { property: 'og:locale', content: 'en_US' },
        { property: 'og:type', content: 'website' },
      ],
      script: [
        { key: 'firefox-viewport', innerHTML: firefoxViewportBootstrap },
        {
          type: 'application/ld+json',
          innerHTML: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: meta.name,
            url: meta.url,
            logo: `${meta.url}/logo/android-chrome-512x512.png`,
            email: meta.email,
            description: meta.description,
            sameAs: [
              socialMedia.github,
              socialMedia.linkedin,
              socialMedia.telegram,
              socialMedia.x,
            ],
          }),
        },
      ],
    },
  },
});

export default config;
