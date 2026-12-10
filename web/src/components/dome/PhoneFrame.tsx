import Image from "next/image";

/**
 * CSS phone frame around an app screen capture (1170 × 2532, @3x of 390 × 844).
 * Decorative: hidden from assistive tech and not focusable.
 */
export function PhoneFrame({ src, sizes }: { src: string; sizes: string }) {
  return (
    <div className="wb-phone" aria-hidden="true" inert>
      <div className="wb-phone-screen">
        <Image src={src} alt="" width={1170} height={2532} sizes={sizes} />
      </div>
    </div>
  );
}
