import Link from "next/link";

const PAGES = [
  ["Models", "/models"],
  ["911 Studio", "/studio"],
  ["Garage", "/studio/garage"],
  ["Workshop", "/service"],
  ["Experience", "/experience"],
  ["Shop", "/shop"],
];

const ELSEWHERE = [
  ["Source code", "https://github.com/Subham-KRLX/Porsche-premium-car-experience"],
  ["Subham Sangwan", "https://subham-sangwan-portfolio-kappa.vercel.app/"],
  ["Porsche", "https://www.porsche.com/"],
];

export function Footer() {
  return (
    <footer className="footer">
      <nav aria-label="Footer">
        <ul className="footer-pages">
          {PAGES.map(([name, href]) => (
            <li key={href}>
              <Link href={href}>{name}</Link>
            </li>
          ))}
        </ul>
        <ul className="footer-elsewhere">
          {ELSEWHERE.map(([name, href]) => (
            <li key={href}>
              <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} (opens in a new tab)`}>
                {name}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p>
        An independent portfolio project by Subham Sangwan, not affiliated with Porsche AG. 3D car based on{" "}
        <a href="https://sketchfab.com/3d-models/free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e" target="_blank" rel="noopener noreferrer">FREE 1975 Porsche 911 (930) Turbo</a> by Karol Miklas,{" "}
        <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>, modified. Cayenne{" "}
        <a href="https://commons.wikimedia.org/wiki/File:2024_Porsche_Cayenne_Turbo_GT_E-Hybrid_Auto.jpg" target="_blank" rel="noopener noreferrer">photo</a> by Calreyn88,{" "}
        <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener noreferrer">CC BY-SA 4.0</a>, resized.
      </p>
    </footer>
  );
}
