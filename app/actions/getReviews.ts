"use server";

export async function getGoogleReviews() {
  // ATENÇÃO: Chave e ID injetados aqui para teste. Mover a chave para o .env da Escola depois.
  const apiKey = process.env.GOOGLE_PLACES_API_KEY || "AIzaSyDbaxd_yyMlYGwFOfH-lSxev1PxjSd5BfQ";
  // ID Temporário (Polli) - Trocar pelo Place ID da Escola JERBS depois
  const placeId = "ChIJ1fF4OMkBz5QR2Dr60Q8_9fw";

  if (!apiKey || !placeId) return [];

  try {
    const res = await fetch(`https://places.googleapis.com/v1/places/${placeId}?languageCode=pt-BR`, {
      headers: {
        "X-Goog-Api-Key": apiKey,
        "X-Goog-FieldMask": "reviews"
      },
      next: { revalidate: 86400 } // Cache for 24h
    });
    const data = await res.json();

    if (data.reviews) {
      return data.reviews
        .filter((r: any) => r.rating >= 4)
        .map((r: any, index: number) => ({
          id: r.name || index.toString(),
          authorName: r.authorAttribution?.displayName || "Cliente",
          rating: r.rating,
          text: r.text?.text || "",
          avatarUrl: r.authorAttribution?.photoUri || null,
        }));
    }
    return [];
  } catch (e) {
    console.error("Error fetching Google Reviews:", e);
    return [];
  }
}
