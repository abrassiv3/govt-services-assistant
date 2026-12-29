import { 
  Inter,
  Cal_Sans,
  JetBrains_Mono,
  Fraunces
} from "next/font/google";
import { NextFont } from "next/dist/compiled/@next/font";

const inter = Inter({ subsets: ["latin"] });
const cal = Cal_Sans({ weight: "400", subsets: ["latin"] });
const jetbrains_mono = JetBrains_Mono({subsets: ["latin"]})
const fraunces = Fraunces({subsets: ["latin"]})

type FontMap = {
  [key: string]: NextFont;
};

export const fontMap: FontMap = {
  Inter: inter,
  "Cal Sans": cal,
  "JB Mono": jetbrains_mono,
  "Fraunces": fraunces,
};
