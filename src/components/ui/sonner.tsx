import { Toaster as Sonner, type ToasterProps } from "sonner";
import {
  CircleCheckIcon,
  InfoIcon,
  TriangleAlertIcon,
  OctagonXIcon,
  Loader2Icon,
} from "lucide-react";
import { useSettingsContext } from "@/context/SettingsContext";

const Toaster = ({ ...props }: ToasterProps) => {
  const { Settings } = useSettingsContext();

  return (
    <Sonner
      theme={Settings.theme as ToasterProps["theme"]}
      className="toaster group"
      icons={{
        success: (
          <CircleCheckIcon className="size-6" />
        ),
        info: <InfoIcon className="size-6" />,
        warning: <TriangleAlertIcon className="size-6 text-yellow-500" />,
        error: <OctagonXIcon className="size-6 text-red-500" />,
        loading: <Loader2Icon className="size-6 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "var(--radius)",
        } as React.CSSProperties
      }
      toastOptions={{
        classNames: {
          toast: "cn-toast",
        },
      }}
      {...props}
    />
  );
};

export { Toaster };
