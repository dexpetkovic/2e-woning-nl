import Document, { Html, Head, Main, NextScript, DocumentContext } from 'next/document';

const GOOGLE_ADSENSE_CLIENT = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT || '';

class MyDocument extends Document {
  static async getInitialProps(ctx: DocumentContext) {
    const initialProps = await Document.getInitialProps(ctx);
    return { ...initialProps };
  }

  render() {
    return (
      <Html lang={this.props.locale ?? 'nl'}>
        <Head>
          <meta name="theme-color" content="#F5F5F7" />
          <meta name="google-adsense-account" content={GOOGLE_ADSENSE_CLIENT} />

          {GOOGLE_ADSENSE_CLIENT && (
            <script
              async
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${GOOGLE_ADSENSE_CLIENT}`}
              crossOrigin="anonymous"
            />
          )}
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
