// wa.me link with a message already typed. The number in international form;
// wa.me wants digits only, without the "+".
export function whatsappLink(number: string | null | undefined, text: string): string | null {
  if (!number) return null;
  return `https://wa.me/${number.replace(/[^\d]/g, "")}?text=${encodeURIComponent(text)}`;
}
