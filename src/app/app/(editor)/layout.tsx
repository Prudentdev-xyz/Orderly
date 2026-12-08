import { SideNav } from "@/components/app-nav";

// Full-screen editors (add or edit a product, categories). Phones: no bottom
// menu, a back arrow at the top and the save button at the bottom.
// Tablets and laptops: the same sidebar as the rest of the app.
export default function EditorLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-1 flex-col md:pl-20 lg:pl-64">
      <SideNav />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col md:max-w-5xl md:px-6">{children}</div>
    </div>
  );
}
