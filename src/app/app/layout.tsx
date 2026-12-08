// Everything under /app is the seller's private area. The proxy redirects
// signed-out visitors; each page also checks through src/lib/auth.ts.
export default function SellerLayout({ children }: LayoutProps<"/app">) {
  return children;
}
