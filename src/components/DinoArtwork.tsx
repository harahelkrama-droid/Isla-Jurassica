import React from 'react';
import { DinoSpeciesId } from '../types/game';

interface DinoArtworkProps {
  speciesId: DinoSpeciesId;
  stars?: number;
  className?: string;
  flip?: boolean;
  showShadow?: boolean;
}

export const DinoArtwork: React.FC<DinoArtworkProps> = ({
  speciesId,
  stars = 1,
  className = 'w-24 h-24',
  flip = false,
  showShadow = true,
}) => {
  const glow = stars >= 3 ? 'drop-shadow(0 0 8px rgba(251,191,36,0.55))' : stars === 2 ? 'drop-shadow(0 0 4px rgba(125,211,252,0.4))' : 'drop-shadow(0 3px 4px rgba(0,0,0,0.45))';

  return (
    <svg
      viewBox="0 0 220 170"
      className={className}
      style={{
        transform: flip ? 'scaleX(-1)' : undefined,
        filter: glow,
        overflow: 'visible',
      }}
      aria-label={speciesId}
    >
      <defs>
        <linearGradient id={`body_${speciesId}`} x1="0" y1="0" x2="0" y2="1">
          {speciesId === 'trex' && (
            <>
              <stop offset="0%" stopColor="#c42b1c" />
              <stop offset="55%" stopColor="#85170e" />
              <stop offset="100%" stopColor="#3f0905" />
            </>
          )}
          {speciesId === 'stegosaurus' && (
            <>
              <stop offset="0%" stopColor="#72a83c" />
              <stop offset="60%" stopColor="#437020" />
              <stop offset="100%" stopColor="#264012" />
            </>
          )}
          {speciesId === 'triceratops' && (
            <>
              <stop offset="0%" stopColor="#a88878" />
              <stop offset="55%" stopColor="#73574b" />
              <stop offset="100%" stopColor="#423029" />
            </>
          )}
          {speciesId === 'velociraptor' && (
            <>
              <stop offset="0%" stopColor="#df9642" />
              <stop offset="58%" stopColor="#9d581b" />
              <stop offset="100%" stopColor="#4f290a" />
            </>
          )}
          {speciesId === 'brachiosaurus' && (
            <>
              <stop offset="0%" stopColor="#9ab06e" />
              <stop offset="60%" stopColor="#5d6e3f" />
              <stop offset="100%" stopColor="#384224" />
            </>
          )}
          {speciesId === 'parasaurolophus' && (
            <>
              <stop offset="0%" stopColor="#41a2b0" />
              <stop offset="58%" stopColor="#206370" />
              <stop offset="100%" stopColor="#123942" />
            </>
          )}
          {speciesId === 'ankylosaurus' && (
            <>
              <stop offset="0%" stopColor="#8c9973" />
              <stop offset="60%" stopColor="#576143" />
              <stop offset="100%" stopColor="#2f3622" />
            </>
          )}
          {speciesId === 'dilophosaurus' && (
            <>
              <stop offset="0%" stopColor="#58a373" />
              <stop offset="60%" stopColor="#2a6341" />
              <stop offset="100%" stopColor="#153622" />
            </>
          )}
          {speciesId === 'carnotaurus' && (
            <>
              <stop offset="0%" stopColor="#cf493c" />
              <stop offset="55%" stopColor="#8c231b" />
              <stop offset="100%" stopColor="#470f0b" />
            </>
          )}
          {speciesId === 'spinosaurus' && (
            <>
              <stop offset="0%" stopColor="#6a82a1" />
              <stop offset="58%" stopColor="#394c66" />
              <stop offset="100%" stopColor="#1e293b" />
            </>
          )}
        </linearGradient>
        <linearGradient id={`plate_${speciesId}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#dc2626" />
          <stop offset="55%" stopColor="#991b1b" />
          <stop offset="100%" stopColor="#450a0a" />
        </linearGradient>
      </defs>

      {showShadow && (
        <ellipse cx="108" cy="148" rx="74" ry="12" fill="rgba(0,0,0,0.42)" />
      )}

      {/* === TYRANNOSAURUS REX (deep crimson with dramatic stripes matching Arena ref) === */}
      {speciesId === 'trex' && (
        <g>
          {/* Tail */}
          <path d="M84,96 Q44,102 12,118 Q48,118 90,118 Z" fill={`url(#body_${speciesId})`} stroke="#240503" strokeWidth="2.5" />
          {/* Back leg */}
          <path d="M98,106 L86,136 L98,144 L108,144 L104,134 L112,108 Z" fill="#4f0d08" stroke="#1f0302" strokeWidth="2" />
          {/* Torso */}
          <path d="M74,84 Q108,62 142,66 Q162,72 158,96 Q148,118 110,122 Q78,122 72,100 Z" fill={`url(#body_${speciesId})`} stroke="#240503" strokeWidth="2.5" />
          {/* Signature cream stripes */}
          <path d="M86,86 Q96,95 92,108" stroke="#f5d0a9" strokeWidth="4.5" strokeLinecap="round" opacity="0.72" fill="none" />
          <path d="M106,76 Q118,88 112,108" stroke="#f5d0a9" strokeWidth="5" strokeLinecap="round" opacity="0.78" fill="none" />
          <path d="M128,74 Q138,88 134,102" stroke="#f5d0a9" strokeWidth="4.5" strokeLinecap="round" opacity="0.72" fill="none" />
          <path d="M62,100 Q54,108 58,114" stroke="#f5d0a9" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" fill="none" />
          {/* Neck + Massive Skull */}
          <path d="M138,68 L156,42 L198,38 L206,54 L194,68 L168,68 L168,82 L194,80 L196,90 L162,92 L144,86 Z" fill={`url(#body_${speciesId})`} stroke="#240503" strokeWidth="2.5" />
          {/* Open jaw inner mouth */}
          <path d="M168,68 L195,68 L192,82 L166,82 Z" fill="#450a0a" />
          {/* Razor teeth */}
          <path d="M172,68 L175,74 L178,68 L182,75 L185,68 L189,74 L192,68" fill="#fff7ed" />
          <path d="M174,82 L177,76 L181,82 L185,77 L189,82" fill="#fff7ed" />
          {/* Eye */}
          <circle cx="174" cy="49" r="4" fill="#fbbf24" stroke="#1c0402" strokeWidth="1.5" />
          <ellipse cx="175" cy="49" rx="1.4" ry="3" fill="#000" />
          {/* Tiny forelimb */}
          <path d="M144,96 L154,104 L162,101 L156,108" stroke="#4f0d08" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Front powerful leg */}
          <path d="M112,108 L100,132 L110,147 L126,147 L124,139 L116,134 L128,110 Z" fill={`url(#body_${speciesId})`} stroke="#240503" strokeWidth="2.5" />
          {/* Claws */}
          <path d="M126,147 L132,147 M120,147 L125,150" stroke="#f5d0a9" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}

      {/* === STEGOSAURUS (olive green with red armored plates matching Arena ref) === */}
      {speciesId === 'stegosaurus' && (
        <g>
          {/* Tail spikes (thagomizer) */}
          <path d="M36,96 L16,74 M42,92 L28,68 M32,104 L14,98" stroke="#fde68a" strokeWidth="4" strokeLinecap="round" />
          {/* Dorsal red plates */}
          {[
            'M68,78 L78,42 L94,74 Z',
            'M92,70 L108,28 L124,68 Z',
            'M120,72 L134,36 L146,74 Z',
            'M142,80 L154,54 L162,84 Z',
            'M48,90 L52,62 L68,86 Z',
          ].map((d, idx) => (
            <path key={idx} d={d} fill={`url(#plate_${speciesId})`} stroke="#280a08" strokeWidth="2" />
          ))}
          {/* Back legs */}
          <path d="M84,116 L78,146 L94,146 L96,118 Z" fill="#2b4714" stroke="#18290b" strokeWidth="2" />
          <path d="M138,118 L136,145 L150,145 L152,120 Z" fill="#2b4714" stroke="#18290b" strokeWidth="2" />
          {/* Body + Tail */}
          <path d="M22,102 Q54,84 82,74 Q122,64 156,82 Q172,94 188,108 Q194,114 186,122 Q168,120 156,116 Q116,128 82,118 Q52,112 22,106 Z" fill={`url(#body_${speciesId})`} stroke="#1a2e0b" strokeWidth="2.5" />
          {/* Small head */}
          <path d="M174,102 L200,104 L204,114 L184,118 Z" fill={`url(#body_${speciesId})`} stroke="#1a2e0b" strokeWidth="2" />
          <circle cx="192" cy="108" r="3" fill="#fbbf24" stroke="#000" strokeWidth="1" />
          {/* Spots */}
          <circle cx="96" cy="96" r="5" fill="#d9f99d" opacity="0.5" />
          <circle cx="116" cy="90" r="6" fill="#d9f99d" opacity="0.45" />
          <circle cx="136" cy="98" r="5" fill="#d9f99d" opacity="0.5" />
          {/* Front/visible legs */}
          <path d="M98,110 L96,148 L114,148 L116,112 Z" fill={`url(#body_${speciesId})`} stroke="#1a2e0b" strokeWidth="2.5" />
          <path d="M148,114 L150,147 L166,147 L164,116 Z" fill={`url(#body_${speciesId})`} stroke="#1a2e0b" strokeWidth="2.5" />
        </g>
      )}

      {/* === TRICERATOPS (classic park hero matching screenshot 1) === */}
      {speciesId === 'triceratops' && (
        <g>
          {/* Back legs */}
          <path d="M74,114 L70,145 L88,145 L90,116 Z" fill="#4f3a32" stroke="#261914" strokeWidth="2" />
          <path d="M132,114 L132,145 L148,145 L148,114 Z" fill="#4f3a32" stroke="#261914" strokeWidth="2" />
          {/* Tail + Torso */}
          <path d="M18,122 Q46,108 66,86 Q104,64 148,76 Q160,86 156,116 Q114,126 70,118 Q42,126 18,122 Z" fill={`url(#body_${speciesId})`} stroke="#2b1c17" strokeWidth="2.5" />
          {/* Iconic scalloped frill */}
          <path d="M138,76 Q142,40 166,46 Q180,54 176,82 L148,96 Z" fill="#6d4c41" stroke="#2b1c17" strokeWidth="2.5" />
          <circle cx="152" cy="58" r="4" fill="#d7ccc8" opacity="0.7" />
          <circle cx="164" cy="62" r="4" fill="#d7ccc8" opacity="0.7" />
          {/* Frill edge spikes */}
          <path d="M144,49 L140,40 L150,46 L156,36 L160,46 L170,40 L168,52" fill="#e7e0dc" stroke="#2b1c17" strokeWidth="1.5" />
          {/* Head & Beak */}
          <path d="M150,78 L188,88 L194,106 L172,116 L146,108 Z" fill={`url(#body_${speciesId})`} stroke="#2b1c17" strokeWidth="2.5" />
          {/* Three ivory horns */}
          <path d="M168,84 L204,66 L178,92 Z" fill="#f5ede6" stroke="#3e2723" strokeWidth="1.5" />
          <path d="M162,78 L192,58 L170,84 Z" fill="#e6dad0" stroke="#3e2723" strokeWidth="1.5" />
          <path d="M188,92 L198,80 L192,98 Z" fill="#f5ede6" stroke="#3e2723" strokeWidth="1.5" />
          {/* Eye */}
          <circle cx="166" cy="96" r="3.5" fill="#18181b" />
          <circle cx="165" cy="95" r="1.2" fill="#fef08a" />
          {/* Foreground legs */}
          <path d="M88,108 L86,147 L106,147 L108,112 Z" fill={`url(#body_${speciesId})`} stroke="#2b1c17" strokeWidth="2.5" />
          <path d="M142,108 L142,147 L160,147 L158,112 Z" fill={`url(#body_${speciesId})`} stroke="#2b1c17" strokeWidth="2.5" />
        </g>
      )}

      {/* === VELOCIRAPTOR === */}
      {speciesId === 'velociraptor' && (
        <g>
          {/* Sleek long tail */}
          <path d="M90,94 Q42,88 10,82 Q44,102 92,108 Z" fill={`url(#body_${speciesId})`} stroke="#381d07" strokeWidth="2" />
          {/* Tiger stripes */}
          <path d="M36,88 L40,98 M56,91 L58,101 M74,92 L76,102" stroke="#381d07" strokeWidth="3.5" strokeLinecap="round" />
          {/* Back leg */}
          <path d="M100,104 L90,128 L104,145 L116,145 L106,128 L112,108 Z" fill="#6b3910" stroke="#2d1604" strokeWidth="2" />
          {/* Agile torso */}
          <path d="M78,94 Q108,76 142,80 Q154,90 144,106 Q116,116 84,110 Z" fill={`url(#body_${speciesId})`} stroke="#381d07" strokeWidth="2.5" />
          <path d="M98,84 L104,104 M116,82 L120,104 M132,84 L134,100" stroke="#381d07" strokeWidth="3.5" strokeLinecap="round" />
          {/* Neck & Head */}
          <path d="M138,82 L158,58 L200,60 L204,70 L180,74 L196,80 L192,86 L160,84 L148,96 Z" fill={`url(#body_${speciesId})`} stroke="#381d07" strokeWidth="2.2" />
          <circle cx="174" cy="65" r="3.5" fill="#fde047" stroke="#000" strokeWidth="1.2" />
          <ellipse cx="175" cy="65" rx="1.2" ry="2.6" fill="#000" />
          {/* Slashing arms */}
          <path d="M140,102 L156,114 L166,110" stroke="#6b3910" strokeWidth="4" strokeLinecap="round" fill="none" />
          {/* Front leg with sickle claw */}
          <path d="M108,104 L102,128 L116,146 L130,146 L124,136 L116,130 L122,108 Z" fill={`url(#body_${speciesId})`} stroke="#381d07" strokeWidth="2.2" />
          <path d="M128,144 Q138,136 135,148" stroke="#fef9c3" strokeWidth="3" fill="none" strokeLinecap="round" />
        </g>
      )}

      {/* === BRACHIOSAURUS === */}
      {speciesId === 'brachiosaurus' && (
        <g>
          {/* Tail */}
          <path d="M74,108 Q38,120 12,134 Q46,128 84,122 Z" fill={`url(#body_${speciesId})`} stroke="#2b331b" strokeWidth="2" />
          {/* Back legs */}
          <path d="M78,116 L76,146 L90,146 L92,118 Z" fill="#46522e" stroke="#222915" strokeWidth="2" />
          <path d="M122,102 L124,146 L138,146 L136,104 Z" fill="#46522e" stroke="#222915" strokeWidth="2" />
          {/* Body */}
          <path d="M68,108 Q104,78 142,84 Q152,96 144,116 Q106,124 72,122 Z" fill={`url(#body_${speciesId})`} stroke="#2b331b" strokeWidth="2.5" />
          {/* Tall soaring neck */}
          <path d="M128,88 L152,20 L166,22 L148,96 Z" fill={`url(#body_${speciesId})`} stroke="#2b331b" strokeWidth="2.5" />
          {/* Head crest */}
          <path d="M150,20 Q162,8 174,16 L186,24 L182,32 L158,30 Z" fill={`url(#body_${speciesId})`} stroke="#2b331b" strokeWidth="2.2" />
          <circle cx="168" cy="21" r="2.8" fill="#fef08a" stroke="#000" strokeWidth="1" />
          {/* Front tall legs */}
          <path d="M88,112 L86,148 L102,148 L104,114 Z" fill={`url(#body_${speciesId})`} stroke="#2b331b" strokeWidth="2.5" />
          <path d="M132,96 L134,148 L150,148 L148,98 Z" fill={`url(#body_${speciesId})`} stroke="#2b331b" strokeWidth="2.5" />
        </g>
      )}

      {/* === PARASAUROLOPHUS === */}
      {speciesId === 'parasaurolophus' && (
        <g>
          <path d="M78,102 Q36,110 12,122 Q48,120 84,118 Z" fill={`url(#body_${speciesId})`} stroke="#0e2c33" strokeWidth="2" />
          <path d="M86,112 L80,146 L94,146 L98,114 Z" fill="#17464f" stroke="#0e2c33" strokeWidth="2" />
          <path d="M70,96 Q106,72 146,84 Q158,102 142,118 Q106,126 74,114 Z" fill={`url(#body_${speciesId})`} stroke="#0e2c33" strokeWidth="2.5" />
          {/* Neck + iconic tube crest */}
          <path d="M136,88 L154,54 L126,24 L138,20 L172,56 L194,68 L188,78 L162,74 L148,96 Z" fill={`url(#body_${speciesId})`} stroke="#0e2c33" strokeWidth="2.2" />
          <path d="M134,26 L160,54" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
          <circle cx="170" cy="63" r="3.2" fill="#fde047" stroke="#000" strokeWidth="1" />
          <path d="M98,108 L94,147 L112,147 L116,112 Z" fill={`url(#body_${speciesId})`} stroke="#0e2c33" strokeWidth="2.2" />
          <path d="M138,110 L146,145 L158,145 L152,112 Z" fill={`url(#body_${speciesId})`} stroke="#0e2c33" strokeWidth="2.2" />
        </g>
      )}

      {/* === ANKYLOSAURUS === */}
      {speciesId === 'ankylosaurus' && (
        <g>
          {/* Tail club */}
          <path d="M62,112 L22,118" stroke="#414a33" strokeWidth="10" strokeLinecap="round" />
          <ellipse cx="20" cy="118" rx="14" ry="11" fill="#d6d3d1" stroke="#2f3622" strokeWidth="2.5" />
          {/* Legs */}
          <path d="M74,118 L70,146 L88,146 L90,120 Z" fill="#3a422d" stroke="#1f2418" strokeWidth="2" />
          <path d="M136,118 L138,146 L154,146 L152,120 Z" fill="#3a422d" stroke="#1f2418" strokeWidth="2" />
          {/* Armored shell */}
          <path d="M58,116 Q72,72 116,70 Q158,72 172,116 Z" fill={`url(#body_${speciesId})`} stroke="#24291b" strokeWidth="2.5" />
          {/* Side spikes */}
          {[76, 98, 120, 142].map((sx, i) => (
            <path key={i} d={`M${sx},82 L${sx + 6},66 L${sx + 14},82 Z`} fill="#d97706" stroke="#24291b" strokeWidth="1.5" />
          ))}
          <path d="M164,98 L196,102 L198,118 L166,120 Z" fill={`url(#body_${speciesId})`} stroke="#24291b" strokeWidth="2.5" />
          <circle cx="184" cy="108" r="3" fill="#fef08a" stroke="#000" strokeWidth="1" />
          {/* Front legs */}
          <path d="M90,118 L88,148 L108,148 L110,118 Z" fill={`url(#body_${speciesId})`} stroke="#24291b" strokeWidth="2.5" />
          <path d="M142,118 L144,148 L162,148 L160,118 Z" fill={`url(#body_${speciesId})`} stroke="#24291b" strokeWidth="2.5" />
        </g>
      )}

      {/* === DILOPHOSAURUS === */}
      {speciesId === 'dilophosaurus' && (
        <g>
          <path d="M88,96 Q44,98 14,108 Q50,116 92,114 Z" fill={`url(#body_${speciesId})`} stroke="#10291a" strokeWidth="2" />
          <path d="M98,108 L90,145 L106,145 L112,110 Z" fill="#1d452d" stroke="#10291a" strokeWidth="2" />
          <path d="M78,94 Q108,74 142,80 Q154,96 138,116 Q106,124 80,110 Z" fill={`url(#body_${speciesId})`} stroke="#10291a" strokeWidth="2.5" />
          {/* Vivid venomous frill */}
          <path d="M150,48 Q128,40 132,74 Q146,88 158,76 Z" fill="#f43f5e" stroke="#4c0519" strokeWidth="2" />
          <path d="M152,54 Q174,40 176,72 Q166,86 154,76 Z" fill="#f43f5e" stroke="#4c0519" strokeWidth="2" />
          <circle cx="142" cy="60" r="3" fill="#fde047" />
          <circle cx="166" cy="58" r="3" fill="#fde047" />
          {/* Neck + twin crests */}
          <path d="M138,84 L152,50 L188,48 L194,62 L170,66 L186,74 L182,82 L156,82 L148,96 Z" fill={`url(#body_${speciesId})`} stroke="#10291a" strokeWidth="2.2" />
          <path d="M158,48 Q166,32 178,46" fill="#fbbf24" stroke="#451a03" strokeWidth="1.5" />
          <circle cx="168" cy="56" r="3" fill="#fef08a" stroke="#000" strokeWidth="1" />
          <path d="M108,108 L104,147 L122,147 L124,110 Z" fill={`url(#body_${speciesId})`} stroke="#10291a" strokeWidth="2.2" />
        </g>
      )}

      {/* === CARNOTAURUS === */}
      {speciesId === 'carnotaurus' && (
        <g>
          <path d="M84,96 Q42,102 12,114 Q48,118 90,116 Z" fill={`url(#body_${speciesId})`} stroke="#2b0806" strokeWidth="2.5" />
          <path d="M98,106 L88,145 L104,145 L110,110 Z" fill="#541410" stroke="#2b0806" strokeWidth="2" />
          <path d="M74,88 Q112,62 146,72 Q158,92 142,118 Q106,126 76,108 Z" fill={`url(#body_${speciesId})`} stroke="#2b0806" strokeWidth="2.5" />
          {/* Bull-horned head */}
          <path d="M138,72 L156,42 L192,44 L198,64 L172,68 L190,78 L184,86 L156,82 L146,94 Z" fill={`url(#body_${speciesId})`} stroke="#2b0806" strokeWidth="2.5" />
          {/* Horns */}
          <path d="M164,44 L154,22 L172,40 Z" fill="#fde68a" stroke="#451a03" strokeWidth="1.5" />
          <path d="M174,44 L170,26 L182,42 Z" fill="#fde68a" stroke="#451a03" strokeWidth="1.5" />
          <circle cx="172" cy="54" r="3.6" fill="#fbbf24" stroke="#000" strokeWidth="1.2" />
          <path d="M112,106 L104,147 L122,147 L126,110 Z" fill={`url(#body_${speciesId})`} stroke="#2b0806" strokeWidth="2.5" />
        </g>
      )}

      {/* === SPINOSAURUS === */}
      {speciesId === 'spinosaurus' && (
        <g>
          {/* Massive dorsal sail */}
          <path d="M72,82 Q82,18 118,18 Q144,24 148,74 Z" fill="#dc2626" stroke="#1e293b" strokeWidth="2.5" />
          <path d="M88,78 L96,28 M108,76 L114,22 M128,74 L132,30" stroke="#fef08a" strokeWidth="4" opacity="0.7" />
          {/* Tail */}
          <path d="M80,96 Q38,100 8,112 Q44,120 88,118 Z" fill={`url(#body_${speciesId})`} stroke="#0f172a" strokeWidth="2.5" />
          <path d="M94,108 L86,146 L102,146 L108,112 Z" fill="#253245" stroke="#0f172a" strokeWidth="2" />
          {/* Torso */}
          <path d="M70,84 Q108,64 148,70 Q158,94 142,118 Q106,126 72,108 Z" fill={`url(#body_${speciesId})`} stroke="#0f172a" strokeWidth="2.5" />
          {/* Elongated crocodile snout */}
          <path d="M142,72 L162,48 L212,56 L212,68 L178,72 L202,80 L196,88 L160,84 L148,96 Z" fill={`url(#body_${speciesId})`} stroke="#0f172a" strokeWidth="2.5" />
          <path d="M180,68 L184,74 L188,68 L192,75 L196,68 L200,74" fill="#fff" />
          <circle cx="170" cy="57" r="3.4" fill="#fbbf24" stroke="#000" strokeWidth="1" />
          <path d="M110,108 L104,147 L122,147 L126,112 Z" fill={`url(#body_${speciesId})`} stroke="#0f172a" strokeWidth="2.5" />
        </g>
      )}
    </svg>
  );
};

/* Gorgeous Prehistoric Dinosaur Egg Sprite for starting parks */
export const DinoEggArtwork: React.FC<{ progress?: number; className?: string }> = ({
  progress = 0,
  className = 'w-24 h-24',
}) => (
  <svg viewBox="0 0 160 160" className={className} style={{ filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.5))' }}>
    <defs>
      <linearGradient id="eggGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#fef3c7" />
        <stop offset="50%" stopColor="#d4b274" />
        <stop offset="100%" stopColor="#87642a" />
      </linearGradient>
      <radialGradient id="eggSpot" cx="40%" cy="35%" r="35%">
        <stop offset="0%" stopColor="#fffbeb" />
        <stop offset="100%" stopColor="#b48a43" />
      </radialGradient>
    </defs>
    <ellipse cx="80" cy="142" rx="42" ry="10" fill="rgba(0,0,0,0.4)" />
    {/* Egg body */}
    <ellipse cx="80" cy="80" rx="46" ry="58" fill="url(#eggGrad)" stroke="#523812" strokeWidth="3" />
    <ellipse cx="68" cy="62" rx="14" ry="22" fill="url(#eggSpot)" opacity="0.65" />
    {/* Spots */}
    <circle cx="98" cy="74" r="7" fill="#694819" opacity="0.5" />
    <circle cx="62" cy="102" r="6" fill="#694819" opacity="0.45" />
    <circle cx="90" cy="110" r="8" fill="#694819" opacity="0.4" />
    {/* Hatching cracks based on progress */}
    {progress >= 1 && (
      <path d="M72,50 L78,64 L68,76" stroke="#291807" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    )}
    {progress >= 2 && (
      <path d="M88,60 L80,74 L92,88 L84,98" stroke="#291807" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    )}
  </svg>
);

/* Iconic circular red predator emblem for bottom-left alert/hub button & Arena VS */
export const PredatorEmblem: React.FC<{ className?: string }> = ({ className = 'w-12 h-12' }) => (
  <svg viewBox="0 0 100 100" className={className}>
    <defs>
      <radialGradient id="predatorRed" cx="45%" cy="40%" r="60%">
        <stop offset="0%" stopColor="#ff4122" />
        <stop offset="65%" stopColor="#b91c1c" />
        <stop offset="100%" stopColor="#4c0505" />
      </radialGradient>
    </defs>
    <circle cx="50" cy="50" r="46" fill="url(#predatorRed)" stroke="#1a1a1a" strokeWidth="5" />
    <path
      d="M28,84 L38,56 L30,44 Q32,26 52,22 Q72,18 82,30 L78,38 L60,38 L76,46 L72,56 L52,52 L56,64 L48,84 Z"
      fill="#0d0505"
    />
    <circle cx="62" cy="30" r="3" fill="#ffedd5" />
  </svg>
);

export const LeafIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className}>
    <path d="M4,20 C4,10 12,3 20,4 C21,12 14,20 4,20 Z" fill="#4ade80" stroke="#14532d" strokeWidth="1.8" />
    <path d="M4,20 L16,8" stroke="#14532d" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M9,15 L12,15 M12,12 L12,9" stroke="#166534" strokeWidth="1.4" strokeLinecap="round" />
  </svg>
);

export const MeatIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className}>
    <path d="M5,14 C3,9 8,4 14,5 C19,6 21,11 19,15 C17,19 7,20 5,14 Z" fill="#ef4444" stroke="#450a0a" strokeWidth="1.8" />
    <ellipse cx="12" cy="12" rx="4.5" ry="3.2" fill="#fca5a5" opacity="0.65" />
    <circle cx="15" cy="11" r="2.2" fill="#fef3c7" stroke="#78350f" strokeWidth="1.2" />
  </svg>
);

export const CoinsIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className}>
    <ellipse cx="10" cy="16" rx="6.5" ry="3.2" fill="#eab308" stroke="#713f12" strokeWidth="1.5" />
    <ellipse cx="10" cy="13" rx="6.5" ry="3.2" fill="#facc15" stroke="#713f12" strokeWidth="1.5" />
    <ellipse cx="15" cy="11" rx="6" ry="3" fill="#fde047" stroke="#713f12" strokeWidth="1.5" />
    <ellipse cx="15" cy="8" rx="6" ry="3" fill="#fef08a" stroke="#713f12" strokeWidth="1.5" />
  </svg>
);

export const CashIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className}>
    <rect x="2" y="7" width="20" height="11" rx="2" fill="#22c55e" stroke="#14532d" strokeWidth="1.7" transform="rotate(-10 12 12)" />
    <rect x="4" y="9" width="16" height="7" rx="1" fill="#4ade80" stroke="#166534" strokeWidth="1" transform="rotate(-10 12 12)" />
    <rect x="10" y="7" width="4" height="11" fill="#fef08a" opacity="0.9" transform="rotate(-10 12 12)" />
  </svg>
);

export const FossilIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" className={className}>
    <path d="M16,3 C11,6 7,12 6,21 C11,17 16,13 18,5 Z" fill="#f5f5f4" stroke="#44403c" strokeWidth="1.7" strokeLinejoin="round" />
    <path d="M14,7 C11,10 9,14 8,18" stroke="#d6d3d1" strokeWidth="1.5" strokeLinecap="round" fill="none" />
  </svg>
);
