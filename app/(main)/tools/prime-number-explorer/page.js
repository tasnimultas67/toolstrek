import { withToolMetadata } from "@/lib/toolMetadata";
import PrimeNumberExplorer from "@/app/(main)/tools-compo/tools/prime-number-explorer/PrimeNumberExplorer";

const CANONICAL = "https://toolstrek.vercel.app/tools/prime-number-explorer";

export const metadata = withToolMetadata("/tools/prime-number-explorer", {
  title: "Prime Number Explorer — Prime Gaps & Factorization | ToolsTrek",
  description: "Explore primes across a custom range with a number map, twin-prime highlights and a live gap chart. Factor integers exactly and inspect divisors, powers and working in your browser.",
  keywords: ["prime number explorer", "prime number chart", "prime gap calculator", "twin prime finder", "prime factorization tool", "prime numbers in range", "number theory tool", "sieve of eratosthenes"],
  alternates: { canonical: CANONICAL },
  openGraph: { title: "Prime Number Explorer | ToolsTrek", description: "Explore prime density, twin primes, prime gaps and exact integer factorization.", url: CANONICAL, siteName: "ToolsTrek", type: "website" },
  twitter: { card: "summary_large_image", title: "Prime Number Explorer | ToolsTrek", description: "Explore primes, gaps, twin pairs and integer factors with interactive number theory tools." },
});

export default function PrimeNumberExplorerPage() {
  return <PrimeNumberExplorer />;
}
