import Svg, {
  Circle,
  Defs,
  LinearGradient,
  Path,
  Rect,
  Stop,
} from "react-native-svg";
import type { SvgProps } from "react-native-svg";

interface LogoProps extends SvgProps {
  size?: number;
}

/** Mindtrace logo mark. Source asset: assets/mindtrace-logo.svg. */
export function Logo({ size = 56, ...rest }: LogoProps) {
  return (
    <Svg width={size} height={size} viewBox="16 16 128 128" {...rest}>
      <Defs>
        <LinearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#9D84E8" />
          <Stop offset="1" stopColor="#6C55B8" />
        </LinearGradient>
      </Defs>
      <Rect x={16} y={16} width={128} height={128} rx={32} fill="url(#bg)" />
      <Path
        d="M42 110 C42 74 42 50 58 50 C72 50 70 90 80 90 C90 90 88 50 102 50 C118 50 118 74 118 110"
        fill="none"
        stroke="#E6E6FA"
        strokeWidth={10}
        strokeLinecap="round"
      />
      <Circle cx={42} cy={110} r={9} fill="#E6E6FA" />
      <Circle cx={118} cy={110} r={14} fill="#C8B6FF" opacity={0.45} />
      <Circle cx={118} cy={110} r={9} fill="#FFFFFF" />
    </Svg>
  );
}
