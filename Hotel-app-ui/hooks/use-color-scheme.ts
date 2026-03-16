// hooks/use-theme-color.ts
import { Colors } from "@/constants/theme";

export function useThemeColor(
  props: { light?: string; dark?: string },
  colorName: keyof typeof Colors,
) {
  // ✅ Your Colors is flat — just return the color directly
  const colorFromProps = props["light"];
  if (colorFromProps) return colorFromProps;
  return Colors[colorName];
}
