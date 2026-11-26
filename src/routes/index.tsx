import { createFileRoute } from "@tanstack/react-router";
import MerchandisingApp from "@/components/MerchandisingApp";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Luisa Spagnoli | Sell-Out & Order Analytics" },
      {
        name: "description",
        content:
          "Interactive merchandising and sell-out performance dashboard integrating multi-PO orders, catalog photos, and retail sell-out tracking.",
      },
      { property: "og:title", content: "Luisa Spagnoli | Sell-Out & Order Analytics" },
      {
        property: "og:description",
        content: "Merchandising and sell-out performance dashboard for the boutique.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <MerchandisingApp />;
}
