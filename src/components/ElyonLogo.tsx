import React from 'react';

interface ElyonLogoProps {
  className?: string;
  id?: string;
}

/**
 * Logotipo Oficial Institucional Elyon Yireh
 * Fiel a la imagen oficial provista:
 * - Isotipo con águila blanca, ojo azul, plumaje radiante y silueta alada azul (#0f75bc)
 * - Texto superior ELYON en carbón oscuro (#2c2c2c), negrita sans-serif
 * - Texto inferior YIREH en verde vibrante (#76b82a), negrita sans-serif
 * - Arco curvo verde (#76b82a) arqueado hacia arriba
 * - Subtítulo cursivo "Tu proyecto de Universidad" dentro del logo en la parte inferior
 */
export const ElyonLogo: React.FC<ElyonLogoProps> = ({ className = 'w-full h-auto', id = 'elyon-official-logo' }) => {
  return (
    <svg
      id={id}
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 350 145"
      className={className}
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <style>{`
          .elyon-bold-charcoal {
            font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
            font-weight: 900;
            font-size: 40px;
            fill: #2c2c2c;
            letter-spacing: 0.5px;
          }
          .elyon-bold-green {
            font-family: 'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
            font-weight: 900;
            font-size: 40px;
            fill: #76b82a;
            letter-spacing: 0.5px;
          }
          .elyon-script-subtitle {
            font-family: 'Dancing Script', 'Caveat', 'Segoe Script', 'Brush Script MT', 'Apple Chancery', cursive;
            font-size: 20px;
            font-weight: 700;
            fill: #2c2c2c;
            font-style: italic;
          }
        `}</style>
      </defs>

      {/* ===================================================================
          1. ISOTIPO OFICIAL ELYON YIREH (Águila y plumas azules)
          =================================================================== */}
      <g transform="translate(6, 8)">
        {/* Fondo azul semicircular ala/cuerpo superior derecho */}
        <path
          d="M 66,12 C 96,12 124,32 124,68 C 124,88 114,102 96,108 C 84,112 68,109 54,100 C 66,94 74,84 76,70 C 78,54 73,34 60,22 C 62,16 64,12 66,12 Z"
          fill="#0f75bc"
        />

        {/* Pluma 1 (superior ~11:30) */}
        <path d="M 44,26 C 41,20 34,14 26,10 C 28,18 33,30 42,40 C 43,35 44,30 44,26 Z" fill="#0f75bc" />
        <path d="M 26,10 Q 35,26 44,40" stroke="#0f75bc" stroke-width="3" stroke-linecap="round" fill="none" />

        {/* Pluma 2 (~10:30) */}
        <path d="M 38,42 C 30,36 20,26 12,24 C 14,32 20,44 32,54 C 34,50 36,46 38,42 Z" fill="#0f75bc" />
        <path d="M 12,24 Q 22,40 34,54" stroke="#0f75bc" stroke-width="3" stroke-linecap="round" fill="none" />

        {/* Pluma 3 (~9:30) */}
        <path d="M 32,58 C 24,54 12,48 4,50 C 8,58 16,68 30,72 C 31,67 31,62 32,58 Z" fill="#0f75bc" />
        <path d="M 4,50 Q 16,62 32,71" stroke="#0f75bc" stroke-width="3.2" stroke-linecap="round" fill="none" />

        {/* Pluma 4 (~8:30) */}
        <path d="M 34,76 C 24,76 14,75 6,80 C 12,85 22,91 36,90 C 35,85 34,80 34,76 Z" fill="#0f75bc" />
        <path d="M 6,80 Q 20,86 38,88" stroke="#0f75bc" stroke-width="3.2" stroke-linecap="round" fill="none" />

        {/* Pluma 5 (~7:30) */}
        <path d="M 40,92 C 30,96 21,102 14,110 C 23,111 34,110 46,102 C 43,98 41,95 40,92 Z" fill="#0f75bc" />
        <path d="M 14,110 Q 28,108 48,100" stroke="#0f75bc" stroke-width="3.2" stroke-linecap="round" fill="none" />

        {/* Pluma 6 (~6:30) */}
        <path d="M 50,104 C 42,112 35,122 31,132 C 39,129 50,124 60,114 C 56,110 52,106 50,104 Z" fill="#0f75bc" />
        <path d="M 31,132 Q 44,124 60,113" stroke="#0f75bc" stroke-width="3.2" stroke-linecap="round" fill="none" />

        {/* Pluma 7 (~5:30) */}
        <path d="M 64,114 C 59,123 54,133 50,142 C 58,136 67,128 76,118 C 71,116 67,114 64,114 Z" fill="#0f75bc" />
        <path d="M 50,142 Q 62,130 76,116" stroke="#0f75bc" stroke-width="3.2" stroke-linecap="round" fill="none" />

        {/* Cuerpo / contorno azul envolvente */}
        <path
          d="M 22,58 C 38,46 64,44 82,56 C 92,62 96,72 94,84 C 88,94 74,100 62,96 C 42,90 28,76 22,58 Z"
          fill="#0f75bc"
        />

        {/* Cabeza del Águila en Blanco (silueta mirando a la derecha) */}
        <path
          d="M 28,58 C 35,46 50,40 66,42 C 76,44 85,50 88,58 C 90,62 89,66 85,72 C 83,76 79,79 76,80 C 75,77 77,72 77,68 C 76,62 72,59 68,58 C 60,56 48,60 38,68 C 34,72 30,78 28,82 C 27,80 25,72 25,66 C 25,62 26,59 28,58 Z"
          fill="#ffffff"
          stroke="#0f75bc"
          stroke-width="2.5"
        />

        {/* Pico ganchudo del Águila (curva marcada hacia abajo) */}
        <path
          d="M 82,56 C 88,58 93,64 91,71 C 89,76 84,79 80,79 C 82,76 83,73 83,69 C 83,65 80,61 76,60 Z"
          fill="#0f75bc"
        />

        {/* Ojo del Águila (círculo azul definido) */}
        <circle cx="61" cy="50" r="3.2" fill="#0f75bc" />
      </g>

      {/* ===================================================================
          2. BLOQUE TIPOGRÁFICO INSTITUCIONAL
          - ELYON (Charcoal)
          - YIREH (Green)
          - Arco curvo verde
          - "Tu proyecto de Universidad" dentro del logo
          =================================================================== */}
      <g transform="translate(142, 10)">
        {/* ELYON */}
        <text x="0" y="42" className="elyon-bold-charcoal">
          ELYON
        </text>

        {/* YIREH */}
        <text x="0" y="86" className="elyon-bold-green">
          YIREH
        </text>

        {/* Arco curvo verde (Underline bow curving gently upwards in the center) */}
        <path
          d="M 0,98 C 45,88 120,88 178,98 C 120,91 45,91 0,98 Z"
          fill="#76b82a"
        />

        {/* Subtítulo oficial: "Tu proyecto de Universidad" */}
        <text
          x="88"
          y="120"
          textAnchor="middle"
          className="elyon-script-subtitle"
        >
          Tu proyecto de Universidad
        </text>
      </g>
    </svg>
  );
};
