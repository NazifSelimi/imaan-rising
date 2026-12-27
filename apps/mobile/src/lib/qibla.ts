import { distanceKm } from '@/src/data/cities';

export const KAABA = { latitude: 21.4225, longitude: 39.8262 };
const RAD = Math.PI / 180;

/** Great-circle bearing to the Kaaba, in degrees from true north. */
export const qiblaBearing = ({ latitude, longitude }: { latitude: number; longitude: number }) => {
  const delta = (KAABA.longitude - longitude) * RAD;
  const y = Math.sin(delta);
  const x = Math.cos(latitude * RAD) * Math.tan(KAABA.latitude * RAD) - Math.sin(latitude * RAD) * Math.cos(delta);
  return (Math.atan2(y, x) / RAD + 360) % 360;
};
export const kaabaDistance = (place: { latitude: number; longitude: number }) => Math.round(distanceKm(place, KAABA));
/** Shortest way from one angle to another, -180 to 180. */
export const turn = (from: number, to: number) => ((((to - from + 180) % 360) + 360) % 360) - 180;
