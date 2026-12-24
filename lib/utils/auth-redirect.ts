export function getSafeRedirectPath(
    redirect: string | null,
): string | null {
    if (!redirect) return null;

    // Only allow internal application paths
    if (
        !redirect.startsWith("/") ||
        redirect.startsWith("//") ||
        redirect.includes("\\")
    ) {
        return null;
    }

    return redirect;
}