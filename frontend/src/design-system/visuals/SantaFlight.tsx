import './santa-flight.css';

function Present({ color }: { color: string }) {
  return <g strokeLinejoin="round">
    <path d="M0 -8C-15 -9 -7 -20 0 -8C7 -20 15 -9 0 -8Z" fill="none" stroke="#ffe69a" strokeWidth="2.2" />
    <rect x="-10" y="-7" width="20" height="17" rx="2" fill={color} />
    <path d="M-10 -6H10V0H-10Z" fill="#531a39" opacity=".3" />
    <rect x="-11.5" y="-8" width="23" height="6" rx="1.6" fill={color} />
    <path d="M-2 -8H2V10H-2Z" fill="#ffdf81" />
    <path d="M-10 -7H10" stroke="white" opacity=".55" />
  </g>;
}

function Reindeer({ lead = false }: { lead?: boolean }) {
  return <g className={lead ? 'santa-lead' : undefined} transform={lead ? 'translate(232 0)' : 'translate(137 6)'}>
    <g className="santa-deer">
      <g strokeLinecap="round" fill="none" strokeWidth="6">
        {[false, true].map(near => <g key={String(near)} stroke={near ? '#d8894c' : '#8b4835'}>
          {[false, true].map(front => (
            <g key={String(front)} transform={`translate(${front ? 36 : 14} 53)`}>
              <g className={front === near ? 'santa-stride' : 'santa-stride santa-stride-offset'}>
                <path d="M0 0 3 10" />
                <g className="santa-hoof">
                  <path d="M3 10 -2 18" />
                  <path d="m-2 18 1 2" stroke="#422537" />
                </g>
              </g>
            </g>
          ))}
        </g>)}
      </g>
      <path d="M11 50Q-3 49 0 37Q8 36 14 44" fill="#fff1cd" />
      <path d="M6 50C7 34 30 44 39 35L44 29 52 38Q49 63 22 61Q5 61 6 50" fill="#d8894c" />
      <path d="M11 58Q41 63 42 37L51 38Q48 68 11 58" fill="#ffe4b4" />
      <path d="M25 41Q31 51 27 61" fill="none" stroke="#b72a36" strokeWidth="5" />
      <path d="M36 38 48 46" stroke="#178a76" strokeWidth="5" />
      <circle cx="45" cy="47" r="3.6" fill="#ffdc62" />
      <g fill="#fff5cf"><circle cx="14" cy="47" r="1.6"/><circle cx="19" cy="44" r="1.4"/><circle cx="20" cy="50" r="1.4"/></g>
      <g className="santa-deer-head">
        <path d="M41 22Q29 17 32 5M32 13 25 9M36 18 38 9M50 21Q60 12 55 3M57 11 63 6M54 15 49 8"
          fill="none" stroke="#ffc579" strokeLinecap="round" strokeWidth="3.6" />
        <path d="M41 23Q28 15 26 22Q28 31 40 30" fill="#efa363"/>
        <ellipse cx="47" cy="29" rx="14" ry="13" fill="#e49753"/>
        <ellipse cx="55" cy="35" rx="11" ry="8" fill="#ffe8bd"/>
        <circle cx="48" cy="27" r="3.1" fill="#342337"/><circle cx="49" cy="26" r="1.1" fill="white"/>
        <ellipse cx="42" cy="33" rx="3.8" ry="2.2" fill="#fa7966"/>
        <path d="M52 36q3 4 6 1" fill="none" stroke="#5c3035" strokeWidth="1.5" strokeLinecap="round"/>
        {lead && <circle cx="63" cy="31" r="9" fill="#ff5353" opacity=".25"/>}
        <circle cx="63" cy="31" r="5.4" fill={lead ? '#ff3d54' : '#522737'}/>
        <circle cx="62" cy="29.5" r="1.5" fill="#fff1d4"/>
      </g>
    </g>
  </g>;
}

function Sleigh() {
  return <g>
    <path d="M16 69 11 80M71 69 79 80M4 80H87Q104 79 101 71Q98 65 93 71"
      stroke="#ffd267" strokeWidth="4" fill="none" strokeLinecap="round"/>
    <path d="M9 58Q-2 36 22 30L16 21 32 24 28 32Q47 39 40 65Z" fill="#288775"/>
    <g transform="translate(17 40) rotate(-16) scale(.83)"><Present color="#be81ff"/></g>
    <g transform="translate(33 46) rotate(10) scale(.9)"><Present color="#37ccb2"/></g>
    <path d="M38 65Q34 37 55 34Q76 34 78 61Z" fill="#ed344a"/>
    <path d="M69 47 83 52" stroke="#ff4853" strokeWidth="13" strokeLinecap="round"/>
    <circle cx="84" cy="51" r="7" fill="#144c4e"/>
    <g transform="translate(45 45)">
      <g className="santa-toss">
        <path d="M1 0 -16 -6" stroke="#ed344a" strokeWidth="12" strokeLinecap="round"/>
        <path d="m-14 -12 -4 10" stroke="#fff4df" strokeWidth="6" strokeLinecap="round"/>
        <path d="M-18 -6C-32 -5 -30 -20 -22 -14Q-18 -19 -18 -6" fill="#27b39c"/>
      </g>
    </g>
    <path d="M37 31C28 38 37 46 43 46Q49 58 61 52Q76 54 77 39Q82 32 73 26Z" fill="#fffaeb"/>
    <rect x="40" y="18" width="34" height="24" rx="12" fill="#ffc19e"/>
    <g fill="#362239"><ellipse cx="51" cy="30" rx="2.2" ry="3"/><ellipse cx="67" cy="30" rx="2.2" ry="3"/></g>
    <g fill="#ff7e77"><ellipse cx="46" cy="34" rx="4" ry="2.5"/><ellipse cx="71" cy="34" rx="3" ry="2.5"/></g>
    <path d="M54 39Q59 50 65 39" fill="#922938"/>
    <path d="M59 36C53 32 52 40 44 38Q51 47 59 40Q68 47 75 38C69 40 65 32 59 36" fill="white"/>
    <ellipse cx="59" cy="35" rx="4.5" ry="3.6" fill="#ff8e76"/>
    <path d="M36 23Q46 5 29 16Q50 -13 72 19Z" fill="#ff4056"/>
    <path d="M38 23Q51 17 73 21" stroke="#fff9e9" strokeWidth="9" strokeLinecap="round"/>
    <circle cx="29" cy="16" r="6.7" fill="#fff9e9"/>
    <path d="M4 47Q61 64 93 48Q88 75 69 75H28Q13 74 4 47" fill="#c91f40"/>
    <path d="M5 48Q61 64 93 48Q83 65 63 66H22Z" fill="#fa4045"/>
    <path d="M4 47Q61 64 93 48M25 74H71" stroke="#ffda78" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
    <path d="m51 57 2 5 6 1-5 3 1 5-4-3-5 3 1-5-4-3 6-1Z" fill="#fff4bf"/>
  </g>;
}

export function SantaFlight({ paused }: { paused: boolean }) {
  return <div className="santa-sky" aria-hidden="true" data-paused={paused}>
    <div className="santa-route">
      <svg viewBox="0 0 304 86" className="santa-team" strokeLinejoin="round">
        <path d="M84 51Q125 77 179 49Q230 71 274 43" fill="none" stroke="#ffce69" strokeWidth="1.8"/>
        <Reindeer /><Reindeer lead />
        <Sleigh />
        {['#ff4262', '#28c7aa', '#9a72ef'].map(color =>
          <g key={color} className="santa-gift">
            <g className="santa-arc">
              <g className="santa-parcel"><Present color={color}/></g>
            </g>
          </g>
        )}
        <g className="santa-trail" fill="#ffdd8a">
          <path d="M-8 58q0 7 7 7-7 0-7 7 0-7-7-7 7 0 7-7M-35 45q0 5 5 5-5 0-5 5 0-5-5-5 5 0 5-5"/>
          <circle cx="-25" cy="68" r="2"/><circle cx="-53" cy="53" r="1.6"/><circle cx="-19" cy="48" r="1.6"/>
        </g>
      </svg>
    </div>
  </div>;
}
