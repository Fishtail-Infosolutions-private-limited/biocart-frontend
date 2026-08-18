/**
 * Safely copies text to the clipboard in all environments:
 * - HTTPS (modern navigator.clipboard API)
 * - HTTP (document.execCommand fallback for Contabo VPS / IP addresses / non-SSL environments)
 * - iOS Safari & Android mobile browsers / webviews
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  // 1. Try Modern Clipboard API first (Secure Contexts: HTTPS / localhost)
  if (
    typeof navigator !== "undefined" &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === "function"
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // If permission is denied or fails in insecure context, fall through to fallback
    }
  }

  // 2. Fallback using document.execCommand('copy') (Works on HTTP, VPS, older browsers)
  if (typeof document !== "undefined") {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;

      // Prevent scrolling and keep invisible
      textArea.style.position = "fixed";
      textArea.style.top = "0";
      textArea.style.left = "-9999px";
      textArea.style.width = "2em";
      textArea.style.height = "2em";
      textArea.style.padding = "0";
      textArea.style.border = "none";
      textArea.style.outline = "none";
      textArea.style.boxShadow = "none";
      textArea.style.background = "transparent";
      textArea.setAttribute("readonly", "");
      textArea.setAttribute("aria-hidden", "true");

      document.body.appendChild(textArea);

      // On iOS devices, select() requires range selection
      textArea.focus({ preventScroll: true });
      textArea.select();
      textArea.setSelectionRange(0, textArea.value.length);

      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);

      if (successful) {
        return true;
      }
    } catch {
      // Fallback failed
    }
  }

  return false;
}

/**
 * Universal Share handler:
 * - Uses Web Share API if supported and available (mobile devices, supported desktops on HTTPS)
 * - Automatically falls back seamlessly to copying the URL to the clipboard on HTTP / unsupported devices
 */
export async function shareOrCopyUrl(options: {
  title?: string;
  text?: string;
  url: string;
}): Promise<"shared" | "copied" | "failed"> {
  const { title, text, url } = options;

  // 1. Check if Web Share API is available and can share
  if (
    typeof navigator !== "undefined" &&
    typeof navigator.share === "function"
  ) {
    try {
      if (typeof navigator.canShare === "function") {
        if (navigator.canShare({ url })) {
          await navigator.share({
            title: title || (typeof document !== "undefined" ? document.title : "BioCart"),
            text: text || undefined,
            url,
          });
          return "shared";
        }
      } else {
        await navigator.share({
          title: title || (typeof document !== "undefined" ? document.title : "BioCart"),
          text: text || undefined,
          url,
        });
        return "shared";
      }
    } catch (err: unknown) {
      // If user cancelled/dismissed the native share sheet, it's not an error
      if (err instanceof Error && err.name === "AbortError") {
        return "shared";
      }
      // If Web Share failed for another reason, fall through to clipboard copy
    }
  }

  // 2. Fallback to copy URL to clipboard
  const copied = await copyToClipboard(url);
  return copied ? "copied" : "failed";
}
