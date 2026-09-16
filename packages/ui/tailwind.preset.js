/**
 * Tokens from the sandow Design System v1.2, read off the kit itself (colour scales with their
 * hex values, Work Sans, the 375×812 grid with 16 px gutters). The raw scales are written out in
 * full on purpose: the kit is the source of truth, not Tailwind's defaults, even where the two
 * happen to agree today.
 *
 * Semantic names (`bg`, `surface`, `text`, `accent`, …) resolve through CSS variables declared in
 * `global.css`, so the same class carries the light and the dark value.
 */

/** @type {Omit<import('tailwindcss').Config, 'content'>} */
module.exports = {
  presets: [require('nativewind/preset')],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // ---------------------------------------------------------------- raw scales (the kit)
        gray: {
          10: '#F3F3F4',
          20: '#D7D8D9',
          30: '#BABBBE',
          40: '#9EA0A5',
          50: '#81858D',
          60: '#676C75',
          70: '#50535B',
          80: '#393C43',
          90: '#24262B',
          100: '#111214',
        },
        orange: {
          10: '#FFEDD5',
          20: '#FED7AA',
          30: '#FDBA74',
          40: '#FB923C',
          50: '#F97316',
          60: '#EA580C',
          70: '#C2410C',
          80: '#9A3412',
          90: '#7C2D12',
          100: '#431407',
        },
        blue: {
          10: '#DBEAFE',
          20: '#BFDBFE',
          30: '#93C5FD',
          40: '#60A5FA',
          50: '#3B82F6',
          60: '#2563EB',
          70: '#1D4ED8',
          80: '#1E40AF',
          90: '#1E3A8A',
          100: '#172554',
        },
        red: {
          10: '#FEE2E2',
          20: '#FECACA',
          30: '#FCA5A5',
          40: '#F87171',
          50: '#EF4444',
          60: '#DC2626',
          70: '#B91C1C',
          80: '#991B1B',
          90: '#7F1D1D',
          100: '#450A0A',
        },
        yellow: {
          10: '#FEF9C3',
          20: '#FEF08A',
          30: '#FDE047',
          40: '#FACC15',
          50: '#EAB308',
          60: '#CA8A04',
          70: '#A16207',
          80: '#854D0E',
          90: '#713F12',
          100: '#422006',
        },
        green: {
          10: '#ECFCCB',
          20: '#D9F99D',
          30: '#BEF264',
          40: '#A3E635',
          50: '#84CC16',
          60: '#65A30D',
          70: '#4D7C0F',
          80: '#3F6212',
          90: '#365314',
          100: '#1A2E05',
        },
        purple: {
          10: '#F3E8FF',
          20: '#E9D5FF',
          30: '#D8B4FE',
          40: '#C084FC',
          50: '#A855F7',
          60: '#9333EA',
          70: '#7E22CE',
          80: '#6B21A8',
          90: '#581C87',
          100: '#3B0764',
        },

        // ------------------------------------------------------- semantic (light ↔ dark by var)
        bg: 'rgb(var(--bg) / <alpha-value>)',
        surface: 'rgb(var(--surface) / <alpha-value>)',
        raised: 'rgb(var(--raised) / <alpha-value>)',
        line: 'rgb(var(--line) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        muted: 'rgb(var(--muted) / <alpha-value>)',
        subtle: 'rgb(var(--subtle) / <alpha-value>)',

        /** Action and progress. One accent, used sparingly (the kit never doubles it up). */
        accent: 'rgb(var(--accent) / <alpha-value>)',
        'accent-press': 'rgb(var(--accent-press) / <alpha-value>)',
        'accent-fg': 'rgb(var(--accent-fg) / <alpha-value>)',
        'accent-soft': 'rgb(var(--accent-soft) / <alpha-value>)',

        /** A chosen value, never an action: selected segment, today, the number you picked. */
        info: 'rgb(var(--info) / <alpha-value>)',
        'info-soft': 'rgb(var(--info-soft) / <alpha-value>)',
        success: 'rgb(var(--success) / <alpha-value>)',
        'success-soft': 'rgb(var(--success-soft) / <alpha-value>)',
        warning: 'rgb(var(--warning) / <alpha-value>)',
        'warning-soft': 'rgb(var(--warning-soft) / <alpha-value>)',
        danger: 'rgb(var(--danger) / <alpha-value>)',
        'danger-soft': 'rgb(var(--danger-soft) / <alpha-value>)',
      },

      /**
       * React Native has no synthetic weights: every weight is its own family. `font-bold` maps
       * to the Bold file, not to a numeric weight applied to Regular.
       */
      fontFamily: {
        sans: ['WorkSans_400Regular'],
        medium: ['WorkSans_500Medium'],
        semibold: ['WorkSans_600SemiBold'],
        bold: ['WorkSans_700Bold'],
        display: ['WorkSans_800ExtraBold'],
      },

      /** Kit scale: Display lg → Heading 2xl/xl/lg/md, then text. Line heights on the 2 px grid. */
      fontSize: {
        display: ['40px', { lineHeight: '44px', letterSpacing: '-0.5px' }],
        '2xl': ['32px', { lineHeight: '38px', letterSpacing: '-0.4px' }],
        xl: ['28px', { lineHeight: '34px', letterSpacing: '-0.3px' }],
        lg: ['24px', { lineHeight: '30px' }],
        md: ['20px', { lineHeight: '26px' }],
        base: ['17px', { lineHeight: '26px' }],
        sm: ['15px', { lineHeight: '22px' }],
        label: ['13px', { lineHeight: '18px' }],
        caption: ['11px', { lineHeight: '16px', letterSpacing: '0.3px' }],
        /** Weights, reps, minutes: the number is the screen. */
        readout: ['64px', { lineHeight: '64px', letterSpacing: '-1.5px' }],
      },

      /** Kit spacing: 2 · 4 · 6 · 8 · 16 · 32 · 64 · 128, which Tailwind's default scale carries. */
      /**
       * Measured off the kit's own screens, not guessed: a button, an input and an option row are
       * all 56 pt tall with a 14 pt corner. They are rounded rectangles, not pills — a pill on a
       * 56 pt control would need 28, and the screens do not do that.
       */
      borderRadius: {
        xs: '6px',
        sm: '10px',
        DEFAULT: '14px',
        control: '14px',
        lg: '14px',
        xl: '20px',
        '2xl': '28px',
        pill: '9999px',
      },

      /** 375 × 812 with 16 px gutters (kit, Mobile Grid); 56 pt is every tappable control. */
      spacing: {
        gutter: '16px',
        control: '56px',
      },
      height: {
        control: '56px',
      },
    },
  },
  plugins: [],
};
