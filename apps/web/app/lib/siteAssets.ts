export type SiteImageAsset = {
  alt: string;
  src: string;
};

export const siteImages = {
  homeHero: {
    alt: "Nairobi's skyline and green parkland in daylight",
    src: "/editorial/photos/nairobi-photo.webp"
  },
  learning: {
    alt: "Notebook and calculator used for financial learning",
    src: "/images/free/planning-notebook-pexels.jpg"
  },
  marketplace: {
    alt: "Laptop, notebook, and calculator on a desk",
    src: "/images/free/calculator-laptop-pexels.jpg"
  },
  simulate: {
    alt: "Calculator and laptop used for planning scenarios",
    src: "/images/free/calculator-laptop-pexels.jpg"
  },
  journal: {
    alt: "Private budget journal and calculator",
    src: "/images/free/private-budget-journal-pexels.jpg"
  },
  land: {
    alt: "Rural road crossing open land in Kenya",
    src: "/images/free/kenya-land-road-unsplash.jpg"
  },
  landLandscape: {
    alt: "River and grassland landscape in Kenya",
    src: "/images/free/nyando-river-unsplash.jpg"
  },
  farmer: {
    alt: "Farmer standing in a rural field",
    src: "/images/free/african-farmer-pexels.jpg"
  }
} satisfies Record<string, SiteImageAsset>;
