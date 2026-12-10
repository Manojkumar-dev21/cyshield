# Gemini image prompts for CYSHIELD

Generate each image in Gemini, download it as PNG, remove the background if needed (e.g. remove.bg or Canva),
save it in `public/images/` with the file name below, then set the path in `src/lib/data.ts` → `images`.

---

## 1. Mascot → `public/images/mascot.png` → `images.mascot = "/images/mascot.png"`

> Pixel art character, 64x64 style scaled up, a small cute astronaut-robot hero in white armour with a black visor showing two
> lime-green happy "^ ^" eyes, small antenna, lime green (#A6F22E) cape flowing, holding a pixel lime-green flag with a shield emblem,
> standing heroically. Retro 16-bit game sprite, crisp hard pixel edges, no anti-aliasing, limited palette of white, grey, black and
> lime green. Transparent background, full body, centered, no text.

## 2. CTF art → `public/images/ctf.png` → `images.ctf = "/images/ctf.png"`

> Pixel art illustration for a "Capture The Flag" cybersecurity contest: the same small white robot hacker sitting at a glowing
> laptop, a lime green flag planted on a server tower, floating padlocks, binary digits and a shield icon around it.
> Retro 16-bit style, crisp pixels, palette of dark teal (#06130F), lime green (#A6F22E), mint (#2EE6B5) and white.
> Transparent background, wide 16:9 composition, no text.

## 3. Prompting art → `public/images/prompting.png` → `images.prompting = "/images/prompting.png"`

> Pixel art illustration for an "AI Prompting" contest: the small white robot typing on a big lime-green pixel keyboard,
> a speech bubble with a blinking cursor, a friendly pixel AI brain/chip glowing above, sparkles. Retro 16-bit game style,
> crisp pixels, palette of dark teal, lime green (#A6F22E), mint (#2EE6B5) and white. Transparent background, wide 16:9, no text.

## 4. Poster Design art → `public/images/poster-design.png` → `images.posterDesign = "/images/poster-design.png"`

> Pixel art illustration for a "Poster Design" contest: the same small white robot hacker sitting at a dark teal desk designing
> a cyber shield poster on a glowing mint-and-lime graphics monitor with a stylus, floating color palette, pen nib tool, and sparkles.
> Retro 16-bit game style, crisp pixels, palette of dark teal (#06130F), lime green (#A6F22E), mint (#2EE6B5) and white. Transparent background, wide 16:9, no text.

## 5. Forensic art → `public/images/forensic.png` → `images.forensic = "/images/forensic.png"`

> Pixel art illustration for a "Digital Forensics" contest: the same small white robot hacker sitting at a dark teal desk inspecting
> a forensic waveform monitor and server tower with a glowing mint magnifying glass, floating evidence folder, padlock, and binary digits.
> Retro 16-bit game style, crisp pixels, palette of dark teal (#06130F), lime green (#A6F22E), mint (#2EE6B5) and white. Transparent background, wide 16:9, no text.

## 6. Logos
- `public/images/hicas-logo.png` → `images.hicasLogo` (use the official college logo file, not AI-generated)
- `public/images/cyshield-logo.png` → `images.cyshieldLogo` (the event logo, if you have one)

Tips: ask Gemini for "transparent background PNG"; if it gives a checkerboard instead, remove the background separately.
Keep the style consistent by attaching the mascot image when generating images 2 and 3 ("use this same character").
