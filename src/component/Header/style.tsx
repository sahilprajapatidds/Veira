import { StyleSheet } from 'react-native';
import { horizontalScale, verticalScale, moderateScale } from '../../utils/responsive';

export const styles = StyleSheet.create({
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

});
