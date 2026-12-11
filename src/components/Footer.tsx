import Link from "next/link";

export function Footer() {
  return (
    <footer className="py-20 border-t border-white/10 px-6">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div>
            <span className="text-3xl font-heading font-bold tracking-[0.2em] uppercase block mb-6">PORSCHE</span>
            <p className="text-zinc-500 text-sm leading-relaxed">
              Experience the fascination of the sports car. Over 75 years of engineering excellence and dreams.
            </p>
          </div>
          <div>
            <h2 className="text-white uppercase tracking-widest text-xs font-bold mb-6">Models</h2>
            <ul className="space-y-4 text-zinc-500 text-sm uppercase tracking-widest">
              <li><Link href="/models" className="hover:text-white transition-colors">718</Link></li>
              <li><Link href="/models" className="hover:text-white transition-colors">911</Link></li>
              <li><Link href="/models" className="hover:text-white transition-colors">Taycan</Link></li>
              <li><Link href="/models" className="hover:text-white transition-colors">Cayenne</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-white uppercase tracking-widest text-xs font-bold mb-6">Experience</h2>
            <ul className="space-y-4 text-zinc-500 text-sm uppercase tracking-widest">
              <li><Link href="/experience" className="hover:text-white transition-colors">Track Experience</Link></li>
              <li><Link href="/experience" className="hover:text-white transition-colors">Travel Experience</Link></li>
              <li><Link href="/experience" className="hover:text-white transition-colors">Ice Experience</Link></li>
            </ul>
          </div>
          <div>
            <h2 className="text-white uppercase tracking-widest text-xs font-bold mb-6">Shop & Service</h2>
            <ul className="space-y-4 text-zinc-500 text-sm uppercase tracking-widest">
              <li><Link href="/shop" className="hover:text-white transition-colors">Lifestyle Shop</Link></li>
              <li><Link href="/service" className="hover:text-white transition-colors">Service Booking</Link></li>
              <li><Link href="/service" className="hover:text-white transition-colors">Genuine Parts</Link></li>
              <li><Link href="/dashboard" className="hover:text-white transition-colors">Account</Link></li>
            </ul>
          </div>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center pt-12 border-t border-white/5 gap-6">
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-4 text-[10px] uppercase tracking-[0.2em] text-zinc-400 font-bold">
            <a href="https://github.com/Subham-KRLX/Porsche-premium-car-experience" target="_blank" rel="noopener noreferrer" aria-label="Source code (opens in a new tab)" className="hover:text-white transition-colors">Source Code</a>
            <a href="https://subham-sangwan-portfolio-kappa.vercel.app/" target="_blank" rel="noopener noreferrer" aria-label="Developer portfolio (opens in a new tab)" className="hover:text-white transition-colors">Developer</a>
            <a href="https://www.porsche.com/" target="_blank" rel="noopener noreferrer" aria-label="Official Porsche website (opens in a new tab)" className="hover:text-white transition-colors">Official Porsche</a>
          </div>
          <p className="text-zinc-400 text-xs leading-relaxed text-center md:text-right max-w-sm">Independent portfolio project by Subham Sangwan. Not affiliated with Porsche AG. 3D car based on{" "}
            <a href="https://sketchfab.com/3d-models/free-1975-porsche-911-930-turbo-8568d9d14a994b9cae59499f0dbed21e" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">FREE 1975 Porsche 911 (930) Turbo</a> by Karol Miklas,{" "}
            <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline hover:text-white">CC BY 4.0</a>, modified.</p>
        </div>
      </div>
    </footer>
  );
}
