/** Official 2:3 construction, drawn with the national colours. */
export function SouthAfricanFlag() {
  return (
    <svg className="flag" viewBox="0 0 90 60" role="img" aria-label="Flag of South Africa">
      <title>Flag of South Africa</title>
      <defs>
        <clipPath id="sa-hoist">
          <path d="m0 0 45 30L0 60z" />
        </clipPath>
        <clipPath id="sa-frame">
          <path d="m0 0h90v60H0z" />
        </clipPath>
      </defs>
      <path fill="#E03C31" d="m0 0h90v30H45z" />
      <path fill="#001489" d="m0 60h90V30H45z" />
      <g clipPath="url(#sa-frame)" fill="none">
        <path stroke="#FFFFFF" strokeWidth="20" d="m90 30H45L0 0v60l45-30" />
        <path fill="#000000" stroke="#FFB81C" strokeWidth="20" clipPath="url(#sa-hoist)" d="m0 0 45 30L0 60" />
        <path stroke="#007749" strokeWidth="12" d="m0 0 45 30h45M0 60l45-30" />
      </g>
    </svg>
  )
}

/**
 * Johannesburg as a single continuous line, no fills. Left to right the
 * tall marks are the Sentech Tower, the Hillbrow Tower (shaft, saucer
 * and mast), Ponte City (a cylinder with a rounded crown), and the
 * Carlton Centre (rectangular slab and roof plant).
 */
const SKYLINE_OUTLINE = [
  "M 0 240",
  // small house with a pitched roof
  "L 16 240 L 16 200 L 40 174 L 64 200 L 64 240",
  // low block
  "L 76 240 L 76 202 L 122 202 L 122 240",
  // mid block
  "L 134 240 L 134 170 L 184 170 L 184 240",
  // Sentech Tower: thin shaft, small platform, mast
  "L 194 240 L 194 106 L 186 98 L 186 88 L 194 80 L 198 80 L 198 38 L 200 26 L 202 38 L 202 80 L 206 80 L 214 88 L 214 98 L 206 106 L 206 240",
  // low and mid blocks approaching Hillbrow
  "L 218 240 L 218 182 L 256 182 L 256 240",
  "L 268 240 L 268 154 L 312 154 L 312 240",
  "L 324 240 L 324 176 L 358 176 L 358 240",
  // Hillbrow Tower: shaft, saucer pod, needle
  "L 366 240 L 366 90",
  "C 366 82 348 80 348 66 C 348 52 366 52 366 48",
  "L 370 48 L 370 16 L 372 5 L 374 16 L 374 48 L 378 48",
  "C 378 52 396 52 396 66 C 396 80 378 82 378 90",
  "L 378 240",
  // blocks between Hillbrow and Ponte
  "L 392 240 L 392 186 L 430 186 L 430 240",
  "L 442 240 L 442 160 L 476 160 L 476 240",
  // Ponte City: tall cylinder, rounded crown
  "L 490 240 L 490 110 Q 490 88 512 88 L 540 88 Q 562 88 562 110 L 562 240",
  // mid-rise, pitched roof, mid-rise
  "L 576 240 L 576 172 L 622 172 L 622 240",
  "L 634 240 L 634 158 L 659 128 L 684 158 L 684 240",
  "L 696 240 L 696 142 L 738 142 L 738 240",
  // Carlton Centre: tall slab and roof plant
  "L 752 240 L 752 58 L 782 58 L 782 40 L 826 40 L 826 58 L 856 58 L 856 240",
  // mid-rises
  "L 870 240 L 870 152 L 916 152 L 916 240",
  "L 928 240 L 928 118 L 986 118 L 986 240",
  "L 998 240 L 998 166 L 1038 166 L 1038 240",
  "L 1050 240 L 1050 144 L 1098 144 L 1098 240",
  // closing arch
  "L 1112 240 A 34 64 0 0 1 1180 240",
  "L 1200 240",
].join(" ")

const SKYLINE_WINDOWS = [
  // vertical window lines on a few mid-rises, same stroke
  "M 588 184 L 588 226 M 600 184 L 600 226 M 612 184 L 612 226",
  "M 882 164 L 882 226 M 894 164 L 894 226 M 906 164 L 906 226",
  "M 940 130 L 940 226 M 952 130 L 952 226 M 964 130 L 964 226 M 976 130 L 976 226",
  "M 1062 156 L 1062 226 M 1074 156 L 1074 226 M 1086 156 L 1086 226",
].join(" ")

export function JohannesburgSkyline() {
  return (
    <svg className="skyline" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g
        fill="none"
        stroke="rgba(255,255,255,0.5)"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={SKYLINE_OUTLINE} vectorEffect="non-scaling-stroke" />
        <path d={SKYLINE_WINDOWS} vectorEffect="non-scaling-stroke" />
      </g>
    </svg>
  )
}
