import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, moderateScale, SCREEN_WIDTH } from '../../utils/responsive';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF9FA',
  },
  contentContainer: {
    width: SCREEN_WIDTH,
    flex: 1,
    backgroundColor: '#FFF9FA',
    overflow: 'hidden',
  },
  topSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -verticalScale(30),
  },
  ellipseBackground: {
    width: '100%',
    height: verticalScale(550), // Reduced from 600 for better responsiveness
    alignItems: 'center',
    justifyContent: 'center',
  },
  ellipseImageStyle: {
    resizeMode: 'contain',
  },
  mainGraphic: {
    width: horizontalScale(141),
    height: horizontalScale(141),
    marginBottom: verticalScale(50),
    resizeMode: 'contain',
  },
  bottomBg: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    width: horizontalScale(730),
    height: verticalScale(277),
    opacity: 0.8,
  },
  bottomSection: {
    marginTop: verticalScale(27),
    flex: 1,
    paddingHorizontal: horizontalScale(24),
    alignItems: 'center',
    paddingBottom: verticalScale(5),
  },
  textContainer: {
    alignItems: 'center',
    width: '100%',
    marginBottom: verticalScale(40),
  },
  title: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(26),
    lineHeight: moderateScale(34),
    letterSpacing: moderateScale(-0.56),
    color: '#1C1C1E',
    textAlign: 'center',
    marginBottom: verticalScale(12),
  },
  subtitle: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(-0.28),
    color: '#8E8E93',
    textAlign: 'center',
    paddingHorizontal: horizontalScale(15),
  },
  paginationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(30),
  },
  dotActive: {
    width: horizontalScale(16),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    backgroundColor: '#F66390',
  },
  dotInactive: {
    width: moderateScale(6),
    height: moderateScale(6),
    borderRadius: moderateScale(3),
    backgroundColor: '#EAEAEA',
    marginLeft: horizontalScale(5),
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 'auto',
  },
  btnSkip: {
    flex: 1,
    height: verticalScale(56),
    borderWidth: 1,
    borderColor: '#FF8FAB',
    borderRadius: moderateScale(15),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: horizontalScale(8),
  },
  btnNext: {
    flex: 1,
    height: verticalScale(56),
    backgroundColor: '#F66390',
    borderRadius: moderateScale(15),
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: horizontalScale(8),
  },
  btnSkipText: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(16),
    color: '#1C1C1E',
  },
  btnNextText: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(16),
    color: '#FFFFFF',
  },
});
