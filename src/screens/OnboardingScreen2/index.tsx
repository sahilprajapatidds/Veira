import React from 'react';
import { View, Text, TouchableOpacity, SafeAreaView, StatusBar, Image, ImageBackground } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { styles } from './style';
import { horizontalScale, verticalScale } from '../../utils/responsive';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { setAppLaunched } from '../../utils/storage';

type OnboardingScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'SecondOnboarding'>;

interface OnboardingScreen2Props {
  onNext: () => void;
  onSkip: () => void;
}

export const OnboardingScreen2 = ({ onNext, onSkip }: OnboardingScreen2Props) => {
  const navigation = useNavigation<OnboardingScreenNavigationProp>();
  const insets = useSafeAreaInsets();

  const handleSkip = async () => {
    onSkip();
  };

  const handleNext = () => {
    onNext();
  };

  return (
    <View style={styles.contentContainer}>
      {/* Top Graphic Section using ImageBackground */}
      <View style={styles.topSection}>
        <ImageBackground
          source={require('../../assets/images/bg.png')}
          style={styles.ellipseBackground}
          imageStyle={styles.ellipseImageStyle}
        >
            <Image
              tintColor={'white'}
              source={require('../../assets/images/notification-bing.png')}
              style={styles.mainGraphic}
            />
        </ImageBackground>
      </View>

      {/* Bottom Glowing Ellipse */}
      <Image
        source={require('../../assets/images/bottomBg.png')}
        style={styles.bottomBg}
        resizeMode="stretch"
      />

      {/* Bottom Text and Controls */}
      <View style={styles.bottomSection}>
        <View style={styles.textContainer}>
          <Text style={styles.title}>Notify contacts instantly</Text>
          <Text style={styles.subtitle}>
            Your circle, instantly aware let trusted contacts know when it matters most
          </Text>
        </View>

        {/* Pagination Dots */}
        <View style={styles.paginationContainer}>
          <View style={styles.dotInactive} />
          <View style={styles.dotActive} />
          <View style={styles.dotInactive} />
        </View>

        {/* Action Buttons */}
        <View style={[styles.buttonContainer, { paddingBottom: Math.max(insets.bottom, verticalScale(20)) }]}>
          <TouchableOpacity style={styles.btnSkip} onPress={handleSkip} activeOpacity={0.7}>
            <Text style={styles.btnSkipText}>Skip</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.btnNext} onPress={handleNext} activeOpacity={0.7}>
            <Text style={styles.btnNextText}>Next</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};
