import { Image as ExpoImage } from 'expo-image';

export function PortraitImage() {
  return (
    <ExpoImage
      source={require('../../assets/images/icon.png')}
      accessibilityLabel="Portrait of Joseph Tabalon"
      contentFit="cover"
      className="w-full aspect-[1.65] md:aspect-[1/1.04]"
    />
  );
}
