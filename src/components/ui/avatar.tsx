import * as React from "react";
import { cn } from "../../lib/utils";

export interface AvatarProps extends React.ImgHTMLAttributes<HTMLImageElement> {}

export const Avatar: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <div className="relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full">
      {children}
    </div>
  );
};

export const AvatarImage: React.FC<AvatarProps> = ({ className, alt, ...props }) => {
  return (
    <img
      className={cn("aspect-square h-full w-full object-cover", className)}
      alt={alt || "User avatar"}
      {...props}
    />
  );
};

export const AvatarFallback: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <span className="flex h-full w-full items-center justify-center bg-gray-200 text-gray-600 text-sm">
      {children}
    </span>
  );
};
