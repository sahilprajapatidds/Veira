import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, moderateScale } from '../../utils/responsive';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff8fa',
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(16),
    // paddingBottom: verticalScale(40),
  },
  title: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(28),
    lineHeight: moderateScale(34),
    letterSpacing: moderateScale(-0.56),
    color: '#1C1C1E',
    marginBottom: verticalScale(5),
    marginTop: verticalScale(10),
  },
  subtitle: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(-0.28),
    color: '#475569',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center'
  },
  peopleImage: {
    width: horizontalScale(140),
    height: horizontalScale(140),
    resizeMode: 'contain',
    marginBottom: verticalScale(20),
  },
  emptyStateText: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(14),
    lineHeight: moderateScale(24),
    color: '#475569',
    textAlign: 'center',
  },
  bottomActions: {
    marginTop: 'auto',
  },
  btnAddContact: {
    width: '100%',
    height: verticalScale(56),
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#F66390',
    borderRadius: moderateScale(15),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(16),
  },
  btnAddContactText: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(16),
    color: '#1C1C1E', // Matching typical dark text as per screenshot, wait, "+ Add Contact" text looks dark
  },
  btnContinue: {
    width: '100%',
    height: verticalScale(56),
    backgroundColor: '#F66390',
    borderRadius: moderateScale(15),
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnContinueText: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(15),
    color: '#FFFFFF',
  },
});
