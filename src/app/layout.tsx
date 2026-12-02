import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import './globals.css';
import { getPublicSettings } from '@/lib/data/settings';
import ReduxProvider from '@/providers/ReduxProvider';
import { SettingsProvider } from '@/providers/SettingsProvider';
import { SmoothScroll } from '@/providers/SmoothScroll';

function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, '');
  if (raw) {
    try {
      return new URL(raw).origin;
    } catch {
      // Fall through to localhost fallback
    }
  }
  return 'http://localhost:3000';
}

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSettings();
  const siteUrl = resolveSiteUrl();

  const defaultTitle =
    settings.defaultMetaTitle ||
    `${settings.companyName} — ${settings.tagline || 'Custom Software, SaaS & AI Engineering'}`;
  const defaultDescription =
    settings.defaultMetaDescription ||
    settings.shortDescription ||
    'Senior engineering team building SaaS, mobile, and AI products for startups and growing companies. Available worldwide.';

  return {
    metadataBase: new URL(siteUrl),
    title: {
      default: defaultTitle,
      template: `%s | ${settings.companyName}`,
    },
    description: defaultDescription,
    ...(settings.faviconUrl
      ? {
          icons: {
            icon: settings.faviconUrl,
            shortcut: settings.faviconUrl,
            apple: settings.faviconUrl,
          },
        }
      : {}),
    openGraph: {
      type: 'website',
      siteName: settings.companyName,
      title: defaultTitle,
      description: defaultDescription,
      url: siteUrl,
      ...(settings.ogImageUrl
        ? {
            images: [
              {
                url: settings.ogImageUrl,
                width: 1200,
                height: 630,
                alt: settings.companyName,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: settings.ogImageUrl ? 'summary_large_image' : 'summary',
      title: defaultTitle,
      description: defaultDescription,
      ...(settings.ogImageUrl ? { images: [settings.ogImageUrl] } : {}),
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getPublicSettings();
  const siteUrl = resolveSiteUrl();

  const sameAs = Object.values(settings.socials)
    .map((url) => url.trim())
    .filter(Boolean);

  const organizationJsonLd: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.companyName,
    url: siteUrl,
    ...(settings.logoUrl ? { logo: settings.logoUrl } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
    ...(settings.email
      ? {
          contactPoint: {
            '@type': 'ContactPoint',
            contactType: 'customer support',
            email: settings.email,
          },
        }
      : {}),
  };

  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd).replace(/</g, '\\u003c'),
          }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var clean = function() {
                    var els = document.querySelectorAll('[bis_skin_checked]');
                    for (var i = 0; i < els.length; i++) {
                      els[i].removeAttribute('bis_skin_checked');
                    }
                  };
                  clean();
                  if (typeof MutationObserver !== 'undefined') {
                    var observer = new MutationObserver(function(mutations) {
                      for (var i = 0; i < mutations.length; i++) {
                        if (mutations[i].attributeName === 'bis_skin_checked') {
                          clean();
                          break;
                        }
                      }
                    });
                    observer.observe(document.documentElement, {
                      attributes: true,
                      subtree: true,
                      attributeFilter: ['bis_skin_checked']
                    });
                    window.addEventListener('DOMContentLoaded', function() {
                      observer.disconnect();
                    }, { once: true });
                  }
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning>
        <ReduxProvider>
          <SettingsProvider settings={settings}>
            <SmoothScroll>
              {children}
              <Toaster richColors position="top-right" />
            </SmoothScroll>
          </SettingsProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
