import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, moderateScale } from '../../utils/responsive';

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff8fa',
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(16),
    paddingBottom: verticalScale(120), // For bottom floating buttons and tab bar
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(20),
  },
  greetingText: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(14),
    color: '#475569',
  },
  titleText: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(22),
    color: '#1C1C1E',
  },
  profileCircle: {
    width: horizontalScale(48),
    height: horizontalScale(48),
    backgroundColor: '#F66390',
    borderRadius: moderateScale(24),
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileLetter: {
    color: '#FFFFFF',
    fontSize: moderateScale(18),
    fontWeight: 'bold',
  },
  startActivityCard: {
    backgroundColor: 'rgba(246, 99, 144, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(246, 99, 144, 0.1)',
    borderRadius: moderateScale(15),
    padding: moderateScale(16),
    marginBottom: verticalScale(16),
  },
  startActivityTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  iconBox: {
    width: horizontalScale(40),
    height: horizontalScale(40),
    backgroundColor: 'rgba(66, 146, 245, 0.1)',
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(12),
  },
  iconSm: {
    width: horizontalScale(20),
    height: horizontalScale(20),
    tintColor: '#4292F5',
  },
  startTitle: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(14),
    color: '#1C1C1E',
  },
  startSub: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(12),
    color: '#475569',
  },
  btnStartMain: {
    backgroundColor: '#F66390',
    height: verticalScale(40),
    borderRadius: moderateScale(12),
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnStartMainText: {
    color: '#FFFFFF',
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(14),
  },
  weeklyCard: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.15)',
    borderRadius: moderateScale(15),
    padding: moderateScale(16),
    marginBottom: verticalScale(16),
  },
  weeklyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(16),
  },
  weeklyTitle: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(14),
    color: '#1C1C1E',
  },
  weeklyBadge: {
    backgroundColor: 'rgba(45, 170, 70, 0.1)',
    paddingHorizontal: horizontalScale(8),
    paddingVertical: verticalScale(4),
    borderRadius: moderateScale(4),
  },
  weeklyBadgeText: {
    color: '#2DAA46',
    fontSize: moderateScale(10),
    fontWeight: 'bold',
  },
  daysContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(16),
  },
  dayItem: {
    alignItems: 'center',
    gap: verticalScale(4),
  },
  dayCircle: {
      width: horizontalScale(32),
      height: horizontalScale(32),
      borderRadius: moderateScale(16),
      justifyContent: 'center',
      alignItems: 'center',
      backgroundColor: 'rgba(148, 163, 184, 0.05)',
  },
  dayCircleActive: {
      backgroundColor: '#F66390',
  },
  dayIcon: {
      width: horizontalScale(14),
      height: horizontalScale(14),
      tintColor: '#FFFFFF',
  },
  dayLetter: {
      fontSize: moderateScale(10),
      color: '#475569',
      textTransform: 'uppercase',
  },
  dayNumber: {
      fontSize: moderateScale(10),
      color: '#1C1C1E',
      fontWeight: '600',
  },
  progressBarBg: {
      height: verticalScale(6),
      backgroundColor: 'rgba(148, 163, 184, 0.1)',
      borderRadius: moderateScale(3),
      overflow: 'hidden',
      marginBottom: verticalScale(8),
  },
  progressBarFill: {
      height: '100%',
      backgroundColor: '#F66390',
      width: '70%',
  },
  consistencyText: {
      textAlign: 'center',
      fontSize: moderateScale(10),
      color: 'rgba(28, 28, 30, 0.6)',
      fontFamily: 'InstrumentSans-SemiBold',
  },
  streakBar: {
      flexDirection: 'row',
      alignItems: 'center',
      // paddingHorizontal: horizontalScale(16),
      paddingVertical: verticalScale(14),
      marginBottom: verticalScale(20),
  },
  streakIconCircle: {
      width: horizontalScale(40),
      height: horizontalScale(40),
      borderRadius: moderateScale(20),
      backgroundColor: '#F5C742',
      justifyContent: 'center',
      alignItems: 'center',
      // marginRight: horizontalScale(12),
  },
  streakTextMain: {
      fontFamily: 'InstrumentSans-SemiBold',
      fontSize: moderateScale(14),
      color: '#1C1C1E',
  },
  streakTextSub: {
      fontFamily: 'InstrumentSans-Regular',
      fontSize: moderateScale(12),
      color: '#475569',
  },
  rankingIcon: {
      width: horizontalScale(40),
      height: horizontalScale(40),
      position: 'absolute',
      right: horizontalScale(16),
      opacity: 0.1,
  },
  sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: verticalScale(12),
  },
  sectionTitle: {
      fontFamily: 'InstrumentSans-SemiBold',
      fontSize: moderateScale(14),
      color: '#1C1C1E',
  },
  viewAllText: {
      fontFamily: 'InstrumentSans-SemiBold',
      fontSize: moderateScale(14),
      color: '#F66390',
  },
  activityCard: {
      backgroundColor: '#FFFFFF',
      borderRadius: moderateScale(15),
      borderWidth: 2, // Restored to 2 as per preference
      borderColor: 'rgba(148, 163, 184, 0.15)', // Increased opacity for visibility
      marginBottom: verticalScale(20),
  },
  activityUser: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: verticalScale(12),
      padding: moderateScale(20)
  },
  activityBox: {
      flex: 1,
      marginLeft: horizontalScale(12),
  },
  userName: {
      fontFamily: 'InstrumentSans-SemiBold',
      fontSize: moderateScale(14),
      color: '#1C1C1E',
  },
  activityTime: {
      fontFamily: 'InstrumentSans-Regular',
      fontSize: moderateScale(12),
      color: '#475569',
  },
  activityTitle: {
      fontFamily: 'InstrumentSans-SemiBold',
      fontSize: moderateScale(16),
      color: '#1C1C1E',
      marginBottom: verticalScale(12),
      paddingHorizontal: horizontalScale(20)
  },
  activityDivider: {
      height: 1,
      backgroundColor: 'rgba(148, 163, 184, 0.2)', // Adjusted to match Figma snippet
  },
  statsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      height: verticalScale(72), // From Figma snippet
  },
  verticalDivider: {
      width: 1,
      backgroundColor: 'rgba(148, 163, 184, 0.2)', // Adjusted to match Figma snippet
      alignSelf: 'stretch',
  },
  statItem: {
      alignItems: 'center',
      flex: 1,
  },
  statLabel: {
      fontSize: moderateScale(10),
      color: '#475569',
      textTransform: 'uppercase',
      marginBottom: verticalScale(2),
  },
  statValue: {
      fontSize: moderateScale(12),
      color: '#1C1C1E',
      fontFamily: 'InstrumentSans-SemiBold',
  },
  floatingActions: {
      // position: 'absolute',
      // bottom: verticalScale(100), // Height of TabBar + some space
      flexDirection: 'row',
      // left: horizontalScale(16),
      // right: horizontalScale(16),
      justifyContent: 'space-between',
  },
  btnWarning: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#F5C742',
      height: verticalScale(56),
      borderRadius: moderateScale(15),
      marginRight: horizontalScale(8),
  },
  btnEmergency: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      backgroundColor: '#FF3B30',
      height: verticalScale(56),
      borderRadius: moderateScale(15),
      marginLeft: horizontalScale(8),
  },
  btnActionText: {
      color: '#FFFFFF',
      fontFamily: 'InstrumentSans-SemiBold',
      fontSize: moderateScale(15),
      marginLeft: horizontalScale(8),
  },
});
