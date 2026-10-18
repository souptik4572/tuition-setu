import { Anek_Bangla, Anek_Devanagari, Anek_Latin } from "next/font/google";

export const anekLatin = Anek_Latin({ subsets: ["latin"], weight: ["500", "700"], variable: "--font-anek-latin" });
export const anekBangla = Anek_Bangla({ subsets: ["bengali"], weight: ["500", "700"], variable: "--font-anek-bangla" });
export const anekDevanagari = Anek_Devanagari({ subsets: ["devanagari"], weight: ["500", "700"], variable: "--font-anek-devanagari" });
