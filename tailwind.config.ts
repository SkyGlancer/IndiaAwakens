import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar-background)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        // Indian theme colors
        saffron: {
          DEFAULT: "var(--saffron)",
          50: "#fff7ed",
          100: "#ffedd5",
          200: "#fed7aa",
          300: "#fdba74",
          400: "#fb923c",
          500: "#f97316",
          600: "#ea580c",
          700: "#c2410c",
          800: "#9a3412",
          900: "#7c2d12",
          950: "#431407",
        },
        "india-green": {
          DEFAULT: "var(--india-green)",
          50: "#f0fdf4",
          100: "#dcfce7",
          200: "#bbf7d0",
          300: "#86efac",
          400: "#4ade80",
          500: "#22c55e",
          600: "#16a34a",
          700: "#15803d",
          800: "#166534",
          900: "#14532d",
          950: "#052e16",
        },
        navy: {
          DEFAULT: "var(--navy)",
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
          950: "#172554",
        },
        "govt-blue": {
          DEFAULT: "var(--govt-blue)",
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
          950: "#172554",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "Open Sans", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
        mono: ["var(--font-mono)", "Menlo", "monospace"],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '128': '32rem',
      },
      maxWidth: {
        '8xl': '88rem',
        '9xl': '96rem',
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.3s ease-in-out",
        "scale-in": "scaleIn 0.2s ease-in-out",
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "bounce-subtle": "bounceSubtle 2s infinite",
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        fadeIn: {
          from: {
            opacity: "0",
          },
          to: {
            opacity: "1",
          },
        },
        slideUp: {
          from: {
            transform: "translateY(20px)",
            opacity: "0",
          },
          to: {
            transform: "translateY(0)",
            opacity: "1",
          },
        },
        scaleIn: {
          from: {
            transform: "scale(0.95)",
            opacity: "0",
          },
          to: {
            transform: "scale(1)",
            opacity: "1",
          },
        },
        bounceSubtle: {
          "0%, 20%, 50%, 80%, 100%": {
            transform: "translateY(0)",
          },
          "40%": {
            transform: "translateY(-4px)",
          },
          "60%": {
            transform: "translateY(-2px)",
          },
        },
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic": "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
        "india-flag": "linear-gradient(to bottom, var(--saffron) 33.33%, white 33.33%, white 66.66%, var(--india-green) 66.66%)",
        "hero-pattern": "linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #fef3c7 100%)",
      },
      boxShadow: {
        "saffron": "0 4px 6px -1px rgba(255, 153, 51, 0.1), 0 2px 4px -1px rgba(255, 153, 51, 0.06)",
        "india-green": "0 4px 6px -1px rgba(19, 136, 8, 0.1), 0 2px 4px -1px rgba(19, 136, 8, 0.06)",
        "navy": "0 4px 6px -1px rgba(0, 0, 128, 0.1), 0 2px 4px -1px rgba(0, 0, 128, 0.06)",
        "elevated": "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
      },
      backdropBlur: {
        xs: "2px",
      },
      screens: {
        xs: "475px",
        "3xl": "1600px",
      },
      zIndex: {
        '100': '100',
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"), 
    require("@tailwindcss/typography"),
    // Custom plugin for Indian theme utilities
    function({ addUtilities, theme }: any) {
      const newUtilities = {
        ".text-saffron": {
          color: "var(--saffron)",
        },
        ".text-india-green": {
          color: "var(--india-green)",
        },
        ".text-navy": {
          color: "var(--navy)",
        },
        ".text-govt-blue": {
          color: "var(--govt-blue)",
        },
        ".bg-saffron": {
          backgroundColor: "var(--saffron)",
        },
        ".bg-india-green": {
          backgroundColor: "var(--india-green)",
        },
        ".bg-navy": {
          backgroundColor: "var(--navy)",
        },
        ".bg-govt-blue": {
          backgroundColor: "var(--govt-blue)",
        },
        ".border-saffron": {
          borderColor: "var(--saffron)",
        },
        ".border-india-green": {
          borderColor: "var(--india-green)",
        },
        ".border-navy": {
          borderColor: "var(--navy)",
        },
        ".hover\\:bg-saffron:hover": {
          backgroundColor: "hsl(25, 100%, 55%)",
        },
        ".hover\\:bg-india-green:hover": {
          backgroundColor: "hsl(120, 91%, 22%)",
        },
        ".hover\\:bg-navy:hover": {
          backgroundColor: "hsl(240, 100%, 20%)",
        },
        ".hover\\:text-saffron:hover": {
          color: "var(--saffron)",
        },
        ".hover\\:text-india-green:hover": {
          color: "var(--india-green)",
        },
        ".hover\\:text-navy:hover": {
          color: "var(--navy)",
        },
        ".glass-effect": {
          backdropFilter: "blur(10px)",
          backgroundColor: "rgba(255, 255, 255, 0.8)",
          border: "1px solid rgba(255, 255, 255, 0.2)",
        },
        ".glass-effect-dark": {
          backdropFilter: "blur(10px)",
          backgroundColor: "rgba(0, 0, 0, 0.8)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        },
      };
      addUtilities(newUtilities);
    },
  ],
} satisfies Config;
