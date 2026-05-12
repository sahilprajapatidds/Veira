import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, moderateScale } from '../../utils/responsive';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff8fa', // Assuming same overall background
  },
  contentContainer: {
    flexGrow: 1,
    paddingHorizontal: horizontalScale(16),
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
    marginBottom: verticalScale(30),
  },
  inputSection: {
    marginBottom: verticalScale(24),
  },
  inputLabel: {
    fontFamily: 'InstrumentSans-Medium',
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(-0.28),
    color: '#1C1C1E',
    marginBottom: verticalScale(8),
  },
  textInputBox: {
    width: '100%',
    height: verticalScale(100),
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
    borderRadius: moderateScale(12),
    paddingHorizontal: horizontalScale(16),
    paddingVertical: verticalScale(12),
  },
  textInput: {
    flex: 1,
    fontFamily: 'InstrumentSans-Medium',
    fontSize: moderateScale(14),
    lineHeight: moderateScale(20),
    letterSpacing: moderateScale(-0.28),
    color: '#1C1C1E',
    textAlignVertical: 'top',
  },
  emergencyBox: {
    backgroundColor: 'rgba(222, 84, 65, 0.1)',
    borderColor: 'rgba(222, 84, 65, 0.2)',
  },
  toggleRowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(30),
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(148, 163, 184, 0.2)',
    marginVertical: verticalScale(20),
  },
  sectionTitle: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(18),
    lineHeight: moderateScale(22),
    color: '#000000',
    marginBottom: verticalScale(20),
  },
  toggleTextContainer: {
    flex: 1,
    paddingRight: horizontalScale(16),
  },
  toggleMainText: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(16),
    lineHeight: moderateScale(24),
    color: '#1C1C1E',
  },
  toggleSubText: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(12),
    lineHeight: moderateScale(18),
    color: '#475569',
  },
  switchTrack: {
    width: horizontalScale(42),
    height: verticalScale(24),
    backgroundColor: '#F66390',
    borderRadius: moderateScale(50),
    justifyContent: 'center',
    paddingHorizontal: horizontalScale(2),
  },
  switchTrackOff: {
    backgroundColor: 'rgba(148, 163, 184, 0.2)',
  },
  switchThumb: {
    width: horizontalScale(20),
    height: horizontalScale(20),
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(50),
    alignSelf: 'flex-end',
  },
  switchThumbOff: {
    alignSelf: 'flex-start',
  },
  bottomActions: {
    marginTop: 'auto',
    marginBottom: verticalScale(10),
    // paddingVertical: verticalScale(30),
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
