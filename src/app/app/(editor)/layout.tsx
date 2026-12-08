// Full-screen editors (add or edit a product, categories): no bottom menu,
// a back arrow at the top and the save button at the bottom instead.
export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto flex w-full max-w-md flex-1 flex-col">{children}</div>;
}
