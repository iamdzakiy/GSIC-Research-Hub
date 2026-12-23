import Image from "next/image";

/** GSIC mark, a 256 px copy of public/favicon.png (850 KB at full size). */
export default function BrandMark({ size = 32, className = "" }: { size?: number; className?: string }) {
  return <Image src="/brand/mark-256.png" alt="" width={size} height={size} sizes={`${size}px`} className={`shrink-0 rounded-lg object-contain ${className}`} style={{ width: size, height: size }} />;
}
