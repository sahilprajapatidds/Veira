import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, moderateScale } from '../../utils/responsive';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff8fa',
  },
  contentContainer: {
    flex: 1,
    paddingHorizontal: horizontalScale(16),
    // paddingBottom: verticalScale(40),
  },
  backButton: {
    width: horizontalScale(48),
    height: horizontalScale(48),
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(15),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: verticalScale(20),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  backIcon: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    resizeMode: 'contain',
  },
  title: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(28),
    lineHeight: moderateScale(34),
    letterSpacing: moderateScale(-0.56),
    color: '#1C1C1E',
    marginBottom: verticalScale(5),
    marginTop: verticalScale(20),
  },
  subtitle: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(-0.28),
    color: '#475569',
    marginBottom: verticalScale(40),
  },
  boldPhoneText: {
    fontFamily: 'InstrumentSans-SemiBold',
    color: '#1C1C1E',
  },
  otpContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(30),
  },
  otpBox: {
    width: horizontalScale(52),
    height: verticalScale(56),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  otpBoxFocused: {
    borderColor: '#F66390',
  },
  otpText: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(24),
    color: '#1C1C1E',
    textAlign: 'center',
  },
  resendContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(40),
  },
  resendText: {
    fontFamily: 'InstrumentSans-Medium',
    fontSize: moderateScale(14),
    color: '#475569',
  },
  resendTimer: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(14),
    color: '#F66390',
  },
  editPhoneText: {
    fontFamily: 'InstrumentSans-Medium',
    fontSize: moderateScale(14),
    color: '#F66390',
    textAlign: 'center',
    marginBottom: verticalScale(16),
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
    fontSize: moderateScale(16),
    color: '#FFFFFF',
  },
});
