import "./globals.css";
import "./cinematic.css";
import "./landing.css";
import "./account/account.css";
import "./studio.css";
import "./student-shell.css";
import "./dashboard/dashboard.css";
import "./learn/lesson.css";
import "./practice/practice.css";
import "./quiz/quiz.css";
import "./onboarding/onboarding.css";
import "./polish.css";
import "./theme-colors.css";
import "./learning-clarity.css";
import "./audit-ui.css";
import "./visualizer.css";
import "./adaptive-debug.css";
import "./placement/placement.css";
import "./dsa/dsa.css";
import "./product-refinement.css";
import "./study-refinement.css";
import ExperienceEffects from "./experience-effects";
import CursorLight from "./cursor-light";
export const metadata = {
  title: "LoopTrail · Master Python, master the logic",
  description: "Continue your Python learning path, one question at a time.",
  icons: { icon: "/favicon.svg" },
  verification: {
    google: "SGnBD2Z1fjwnB3EAjz_m31yY0_niAeWYKKOFn77Gz-M"
  }
};
import Script from "next/script";

export default function RootLayout({
  children
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>
        {children}
        <CursorLight />
        <ExperienceEffects />

        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-KQ3JQE6YK5"
          strategy="afterInteractive"
        />

        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-KQ3JQE6YK5');
          `}
        </Script>
      </body>
    </html>
  );
}
