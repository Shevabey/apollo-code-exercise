import { toast as baseToast } from "@/hooks/use-toast";

type ToastVariant = "default" | "destructive";

const show = (message: string, variant: ToastVariant = "default") =>
  baseToast({
    title: message,
    variant,
  });

export const toast = {
  success: (message: string) => show(message, "default"),
  info: (message: string) => show(message, "default"),
  warning: (message: string) => show(message, "default"),
  error: (message: string) => show(message, "destructive"),
};

