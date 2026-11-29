import type { Metadata } from 'next';
import { Toaster } from 'sonner';
import './globals.css';
import ReduxProvider from '@/providers/ReduxProvider';
import { SmoothScroll } from '@/providers/SmoothScroll';

export const metadata: Metadata = {
  title: 'Zenvisoft - Software Engineering & Digital Solutions',
  description:
    'Zenvisoft builds modern digital products, high-performance web systems, and scalable cloud solutions for ambitious tech leaders.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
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
          <SmoothScroll>
            {children}
            <Toaster richColors position="top-right" />
          </SmoothScroll>
        </ReduxProvider>
      </body>
    </html>
  );
}
