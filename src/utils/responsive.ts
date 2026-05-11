import { Dimensions, Platform } from 'react-native';

const { width, height } = Dimensions.get('window');

// Figma base dimensions
const guidelineBaseWidth = 393;
const guidelineBaseHeight = 852;

export const SCREEN_WIDTH = width;
export const SCREEN_HEIGHT = height;

// Check if device is a tablet based on the shortest dimension length
export const isTablet = Math.min(width, height) >= 600;

/**
 * Returns a width-based scaled size.
 * Good for padding, margin, width, etc.
 */
export const horizontalScale = (size: number) => {
  if (isTablet) return size * 1.5; // Custom scaling factor for tablets to be visually pleasant
  return (width / guidelineBaseWidth) * size;
};

/**
 * Returns a height-based scaled size.
 * Good for height, top/bottom margins, etc.
 */
export const verticalScale = (size: number) => {
  if (isTablet) return size * 1.5;
  return (height / guidelineBaseHeight) * size;
};

/**
 * Returns a moderate scaled size, which is a mix of horizontal scale
 * and the original size to prevent extreme scaling on iPads making fonts massive.
 * Ideal for fonts.
 */
export const moderateScale = (size: number, factor = 0.5) => {
  if (isTablet) return size * 1.4; // Static subtle boost for texts/elements on tablets
  return size + (horizontalScale(size) - size) * factor;
};

export const IS_IOS = Platform.OS === 'ios';
export const IS_ANDROID = Platform.OS === 'android';
