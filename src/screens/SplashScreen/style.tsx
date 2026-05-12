import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, moderateScale, SCREEN_WIDTH } from '../../utils/responsive';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFE8E8',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  ellipse: {
    position: 'absolute',
    width: horizontalScale(730),
    height: verticalScale(277),
    backgroundColor: '#FFE4EC',
    borderRadius: horizontalScale(730) / 2,
    opacity: 0.6,
  },
  ellipseTop: {
    top: verticalScale(-138),
    left: (SCREEN_WIDTH - horizontalScale(730)) / 2,
  },
  ellipseBottom: {
    top: verticalScale(713), 
    left: (SCREEN_WIDTH - horizontalScale(730)) / 2,
  },
  contentGroup: {
    width: horizontalScale(345),
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  brandTitle: {
    fontFamily: 'InstrumentSans-Bold',
    fontSize: moderateScale(56),
    color: '#ED5A80',
    letterSpacing: moderateScale(2),
    marginBottom: verticalScale(8),
  },
  welcomeText: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(24),
    color: '#1C1C1E',
    // marginBottom: verticalScale(16),
  },
  subtitleText: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(14),
    color: '#8A8A8A',
    textAlign: 'center',
    lineHeight: moderateScale(20),
    paddingHorizontal: horizontalScale(10),
    // marginBottom: verticalScale(6),
  },
});
