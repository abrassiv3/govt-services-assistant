import type { Metadata } from "next";
import "./globals.css";
import { KenyaEmblem } from "@/components/icons/Icons";

export const metadata: Metadata = {
  title: "Huduma AI",
  description: "Kenya's Government Services Assistant Prototype",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
//   return (
//     <html lang="en">
//       {/* min-h-screen and flex-col create the vertical track for mt-auto to push against */}
//       <body className="min-h-screen flex flex-col select-none">
//         <NavBar />
//         {/* Main content wrapper */}
//         <main className="grow">
//           {children}
//         </main>
        
//         <Footer />
//       </body>
//     </html>
//   );
// }