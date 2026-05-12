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
    paddingBottom: verticalScale(40),
  },
  backIcon: {
    width: horizontalScale(48),
    height: horizontalScale(48),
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
  inputWrapper: {
    marginBottom: verticalScale(16),
  },
  inputLabel: {
    fontFamily: 'InstrumentSans-Medium',
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(-0.28),
    color: '#1C1C1E',
    marginBottom: verticalScale(8),
  },
  inputContainer: {
    width: '100%',
    height: verticalScale(52),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(16),
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    fontFamily: 'InstrumentSans-Medium',
    fontSize: moderateScale(14),
    color: '#1C1C1E',
  },
  btnReset: {
    width: '100%',
    height: verticalScale(56),
    backgroundColor: '#F66390',
    borderRadius: moderateScale(15),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: verticalScale(40),
  },
  btnResetText: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(16),
    color: '#FFFFFF',
  },
});
