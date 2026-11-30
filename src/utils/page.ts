import type { PageContentBlock } from "../../emdash-env";

type HeroBlock = Extract<PageContentBlock, { _type: "marketing_hero" }>;
type HeroImage = NonNullable<HeroBlock["image"]>;

// Image values written through the API can hold strings that aren't valid URLs.
function absoluteUrl(value: string, origin: string): string | undefined {
	try {
		return new URL(value, origin).href;
	} catch {
		return undefined;
	}
}

export function imageHref(image: HeroImage): string | undefined {
	if (image.src) return image.src;
	// Only media in the site's own storage is served by the media file route.
	if ((image.provider ?? "local") !== "local") {
		return image.previewUrl ?? undefined;
	}
	const storageKey = typeof image.meta?.storageKey === "string" ? image.meta.storageKey : image.id;
	return storageKey ? `/_emdash/api/media/file/${storageKey}` : undefined;
}

/**
 * Fallbacks for `getSeoMeta()` from the page's first hero, used when the
 * page's SEO panel is empty: its subheadline describes the page and its photo
 * is the share image.
 */
export function heroSeoDefaults(blocks: PageContentBlock[] | undefined, origin: string) {
	const hero = blocks?.find((block): block is HeroBlock => block._type === "marketing_hero");
	const shareImage = hero?.image && imageHref(hero.image);
	return {
		defaultDescription: hero?.subheadline?.trim() || undefined,
		defaultOgImage: shareImage ? absoluteUrl(shareImage, origin) : undefined,
	};
}
