import React from "react";
import * as LucideIcons from "lucide-react";

interface LucideIconProps extends React.SVGProps<SVGSVGElement> {
  name: string;
  size?: number;
  color?: string;
  className?: string;
}

export const LucideIcon: React.FC<LucideIconProps> = ({
  name,
  size = 18,
  color,
  className,
  ...props
}) => {
  try {
    // Resolve icon component dynamically with safe fallback
    const IconComponent = (LucideIcons as any)[name] || LucideIcons.Sliders;
    return <IconComponent size={size} color={color} className={className} {...props} />;
  } catch (err) {
    // Ultimate fallback if any rendering error happens
    const Fallback = LucideIcons.Sliders;
    return <Fallback size={size} color={color} className={className} {...(props as any)} />;
  }
};
