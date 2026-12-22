import { useState } from "react";
import { Image, View } from "react-native";

const art = {
  foundations: { source: require("../../assets/editorial/photos/foundations.jpg"), alt: "A woman taking notes beside a laptop during online study." },
  mmf: { source: require("../../assets/editorial/photos/mmf.jpg"), alt: "A woman reviewing printed documents beside a laptop." },
  time: { source: require("../../assets/editorial/photos/time.jpg"), alt: "A person making notes with a calculator and laptop on the desk." },
  land: { source: require("../../assets/editorial/photos/land.jpg"), alt: "A dirt road through Oserengoni Wildlife Sanctuary in Kenya. Landscape context, not a property listing." }
};

export function TopicArt({ subject = "", aspectRatio = 1.8 }: { subject?: string; aspectRatio?: number }) {
  const [width, setWidth] = useState(320);
  const key = /land|property|boundary/i.test(subject) ? "land"
    : /treasury|bond|maturity|timeline|time and access/i.test(subject) ? "time"
    : /money.market|mmf|pooled|fund manager/i.test(subject) ? "mmf" : "foundations";
  return <View onLayout={(event) => setWidth(event.nativeEvent.layout.width)} style={{ width: "100%", marginBottom: 12 }}>
    <Image source={art[key].source} accessibilityLabel={art[key].alt} accessible resizeMode="contain" style={{ width: "100%", height: width / aspectRatio, borderRadius: 6, backgroundColor: "#F2F6F8" }} />
  </View>;
}
