export const metadata = { title: "Cookie Policy" };

export default function CookiePolicyPage() {
  return (
    <main className="container policy-page">
      <p className="eyebrow">UNIGLOW BEAUTY SPOT</p>
      <h1>Cookie Policy</h1>
      <p>
        This site does not currently use cookies for advertising or analytics.
        It uses browser storage so core shopping features work as you browse.
      </p>

      <h2>Your beauty bag</h2>
      <p>
        We save your cart in your browser&apos;s local storage so it is still
        available when you return to the site on the same browser. You can clear
        it by removing this site&apos;s stored data in your browser settings.
      </p>

      <h2>Checkout</h2>
      <p>
        During checkout, session storage helps prevent a repeated submission
        while you prepare an order message for WhatsApp. This temporary data is
        held in your browser session.
      </p>

      <h2>Third-party services</h2>
      <p>
        When you choose to continue to WhatsApp, you leave this site and
        WhatsApp&apos;s own privacy and cookie terms apply. This policy may be
        updated if the site&apos;s use of browser storage or cookies changes.
      </p>
    </main>
  );
}
