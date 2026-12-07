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
 * Original silhouette. Left to right the tall marks are the Hillbrow Tower
 * (shaft, pod and mast), Ponte City (cylinder with its crown), and the
 * Carlton Centre (rectangular slab and roof plant).
 */
export function JohannesburgSkyline() {
  return (
    <svg className="skyline" viewBox="0 0 1200 240" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
      <g fill="#141414" stroke="rgba(255,255,255,0.34)" strokeWidth="1.15">
        <path d="M0 240V196h36V174h32V188h40V150h28V168h36V142h24V176h40V158h30V240Z" />
        <path d="M280 240V168h26V146h22V172h30V150h20V240Z" />
        <path d="M620 240V158h30V136h26V164h32V148h22V176h28V240Z" />
        <path d="M900 240V150h24V124h20V146h28V118h18V156h32V138h26V240Z" />
        <path d="M1068 240V172h34V154h40V186h58V240Z" />
      </g>
      <g fill="#1c1c1c" stroke="rgba(255,255,255,0.5)" strokeWidth="1.25" strokeLinejoin="round">
        <path d="M392 240V100H380V72H388V56H396V12L398 2l2 10V56H408V72H416V100H404V240Z" />
        <path d="M458 240V118H448V108A41 28 0 0 0 530 108V118H520V240Z" />
        <path d="M706 240V58h36V36h52V58h36V240H706Z" />
      </g>
    </svg>
  )
}
